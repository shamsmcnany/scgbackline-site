/**
 * Booqable → site sync. Runs before every build (npm "prebuild").
 *
 * Reads product groups, bundles and collections from Booqable's API v4 with the
 * BOOQABLE_API_KEY environment variable (set in Vercel, never in the repo) and writes:
 *   src/data/booqable.json   – what the site builds from (names, prices, photos, archived flags)
 *   public/sync-report.json  – a short public summary for checking the sync (no secrets)
 *
 * If the key is missing or Booqable can't be reached, it keeps the last good
 * booqable.json (or writes an empty one) so the build still succeeds with the
 * hand-curated product data.
 */
import fs from 'node:fs';
import path from 'node:path';

const COMPANY = 'shams-creative-group';
const BASE = `https://${COMPANY}.booqable.com/api/4`;
const KEY = process.env.BOOQABLE_API_KEY;
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(root, 'src/data/booqable.json');
const REPORT = path.join(root, 'public/sync-report.json');

const now = new Date().toISOString();
const write = (file, data) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
};

function fallback(reason) {
  const existing = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : null;
  const keep = existing && existing.ok ? { ...existing, stale: true, staleReason: reason } : { ok: false, reason, syncedAt: now, items: [], collections: [] };
  write(OUT, keep);
  write(REPORT, { ok: false, reason, at: now, usingPrevious: !!(existing && existing.ok) });
  console.log(`[booqable-sync] skipped: ${reason}${existing && existing.ok ? ' (kept previous data)' : ''}`);
}

async function get(pathname, params = {}) {
  const out = [];
  for (let page = 1; page <= 20; page++) {
    const qs = new URLSearchParams({ 'page[size]': '100', 'page[number]': String(page), ...params });
    const res = await fetch(`${BASE}/${pathname}?${qs}`, {
      headers: { Authorization: `Bearer ${KEY}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) throw new Error(`${pathname} → HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const body = await res.json();
    const rows = Array.isArray(body.data) ? body.data : [];
    out.push(...rows.map((r) => ({ id: r.id, ...(r.attributes ?? r), relationships: r.relationships })));
    if (rows.length < 100) return { rows: out, included: body.included ?? [], meta: body.meta };
  }
  return { rows: out, included: [] };
}

const text = (html) =>
  (html ?? '')
    .replace(/<\/(p|li|h\d|div)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;|&rsquo;/g, '’')
    .replace(/&quot;|&ldquo;|&rdquo;/g, '"')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n\n')
    .trim();

function price(r) {
  const structured = r.price_type && r.price_type !== 'simple' && r.price_type !== 'none';
  const cents = structured ? (r.structure_price_in_cents ?? r.base_price_in_cents) : r.base_price_in_cents;
  if (!cents || r.price_type === 'none') return null;
  return { cents, period: r.price_period ?? 'day', type: r.price_type ?? 'simple' };
}

async function main() {
  if (!KEY) return fallback('BOOQABLE_API_KEY not set');

  const [groups, bundles] = await Promise.all([get('product_groups'), get('bundles')]);
  let collections = { rows: [] };
  try { collections = await get('collections', { include: 'collection_items' }); } catch (e) { console.log(`[booqable-sync] collections: ${e.message}`); }

  // collection id -> name, and item id -> [collection names]
  const colName = new Map(collections.rows.map((c) => [c.id, c.name]));
  const membership = new Map();
  for (const inc of collections.included ?? []) {
    const a = inc.attributes ?? inc;
    const item = a.item_id ?? a.product_group_id ?? a.bundle_id;
    const col = a.collection_id;
    if (item && col) membership.set(item, [...(membership.get(item) ?? []), colName.get(col) ?? col]);
  }

  const items = [
    ...groups.rows.map((r) => ({ kind: 'product', r })),
    ...bundles.rows.map((r) => ({ kind: 'bundle', r })),
  ].map(({ kind, r }) => ({
    kind,
    id: r.id,
    slug: r.slug,
    name: r.name,
    archived: !!r.archived,
    showInStore: r.show_in_store !== false,
    description: text(r.description),
    excerpt: text(r.excerpt),
    photoUrl: r.photo_url ?? null,
    price: price(r),
    tags: r.tag_list ?? [],
    collections: membership.get(r.id) ?? [],
    seoTitle: r.seo_title ?? null,
    seoDescription: r.seo_description ?? null,
    updatedAt: r.updated_at ?? null,
  }));

  const data = { ok: true, syncedAt: now, collections: collections.rows.map((c) => ({ id: c.id, name: c.name, slug: c.slug })), items };
  write(OUT, data);
  write(REPORT, {
    ok: true,
    at: now,
    counts: { products: groups.rows.length, bundles: bundles.rows.length, archived: items.filter((i) => i.archived).length, collections: data.collections.length },
    items: items.map((i) => ({ slug: i.slug, name: i.name, kind: i.kind, archived: i.archived, showInStore: i.showInStore, price: i.price, collections: i.collections, hasPhoto: !!i.photoUrl })),
    collections: data.collections,
    sampleFields: Object.keys(groups.rows[0] ?? {}).filter((k) => k !== 'relationships'),
  });
  console.log(`[booqable-sync] ${groups.rows.length} products, ${bundles.rows.length} bundles, ${data.collections.length} collections`);
}

main().catch((e) => fallback(e.message));
