/**
 * Tiny search engine for the site's catalog (a few dozen items), shared by the
 * header dropdown and the /search page. Runs entirely in the browser.
 *
 * Matching, per word typed: exact word > start of a word > one-letter typo.
 * Every word must match somewhere. Shorthand works because product names are
 * also indexed with joined and split forms: "CDJ-3000" -> cdj, 3000, cdj3000;
 * "DDJ-FLX4" -> flx4, flx, 4.
 */
export type Item = {
  t: 'p' | 'c' | 'f';
  id: string;
  name: string;
  url: string;
  sub: string;
  img?: string;
  fit?: string;
  bundle?: boolean;
  col?: string;
  kw: string;
  body: string;
};
export type Index = { items: Item[]; popular: string[] };
export type Hit = { item: Item; score: number };

type Doc = { item: Item; fields: { tokens: Set<string>; list: string[]; w: number }[] };

const STOP = new Set(['for', 'the', 'a', 'an', 'and', 'of', 'to', 'in', 'rent', 'rental', 'rentals', 'renting', 'hire', 'nashville', 'tn', 'near', 'me']);

const norm = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/["”″]/g, ' inch ').replace(/['’]/g, '');

const raw = (s: string) => norm(s).split(/[^a-z0-9]+/).filter(Boolean);

/** Words plus their letter/number pieces and joined neighbours, for matching shorthand. */
function expand(s: string): string[] {
  const words = raw(s);
  const out = new Set(words);
  words.forEach((w, i) => {
    w.split(/(?<=[a-z])(?=\d)|(?<=\d)(?=[a-z])/).forEach((part) => out.add(part));
    if (i < words.length - 1) out.add(w + words[i + 1]);
    if (w.endsWith('s') && w.length > 3) out.add(w.slice(0, -1));
  });
  return [...out];
}

function oneEditApart(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else if (a[i + 1] === b[j] && a[i] === b[j + 1]) { i += 2; j += 2; } // swapped letters
    else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

export function build(index: Index): Doc[] {
  return index.items.map((item) => {
    const spec: [string, number][] = [[item.name, 10], [item.kw, 5], [item.t === 'f' ? '' : item.sub, 3], [item.body, 1]];
    return {
      item,
      fields: spec.map(([text, w]) => {
        const list = expand(text);
        return { tokens: new Set(list), list, w };
      }),
    };
  });
}

function wordScore(q: string, doc: Doc, fuzzy = true): number {
  let best = 0;
  for (const f of doc.fields) {
    if (f.tokens.has(q)) { best = Math.max(best, f.w); continue; }
    for (const t of f.list) {
      if (q.length >= 2 && t.startsWith(q)) best = Math.max(best, f.w * 0.75);
      else if (fuzzy && q.length >= 4 && t.length >= 4 && oneEditApart(q, t)) best = Math.max(best, f.w * 0.45);
    }
  }
  return best;
}

const TYPE_WEIGHT = { p: 1, c: 0.95, f: 0.55 };

export function search(docs: Doc[], query: string): Hit[] {
  let words = raw(query);
  const meaningful = words.filter((w) => !STOP.has(w));
  if (meaningful.length) words = meaningful;
  if (!words.length) return [];

  // Typo matching only kicks in for words nothing matches as typed, so "table" doesn't also find "cable".
  const fuzzyFor = new Map(words.map((w) => [w, !docs.some((d) => wordScore(w, d, false) > 0)]));

  const run = (requireAll: boolean) =>
    docs
      .map((doc) => {
        let score = 0, matched = 0;
        for (const w of words) {
          const single = w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : '';
          const s = Math.max(wordScore(w, doc, fuzzyFor.get(w)), single ? wordScore(single, doc, fuzzyFor.get(w)) : 0);
          if (s > 0) { matched++; score += s; }
        }
        if (requireAll ? matched < words.length : matched < Math.ceil(words.length / 2)) return null;
        if (norm(doc.item.name).startsWith(norm(query).trim())) score += 4; // typed the start of the name
        if (doc.item.bundle && /bundle|package|combo|booth|setup/.test(norm(query))) score += 3;
        const accessory = doc.item.col === 'accessories' ? 0.85 : 1; // stands and cables shouldn't outrank the gear itself
        return { item: doc.item, score: score * TYPE_WEIGHT[doc.item.t] * accessory * (matched / words.length) };
      })
      .filter((h): h is Hit => !!h)
      .sort((a, b) => b.score - a.score || a.item.name.length - b.item.name.length);

  const strict = run(true);
  const hits = strict.length ? strict : run(false);
  // Drop long-tail matches (a word buried in a description) that score far below the best result.
  const top = hits[0]?.score ?? 0;
  return hits.filter((h) => h.score >= top * 0.25);
}

/** Highlights the typed words inside a label, for the dropdown. */
export function highlight(text: string, query: string): string {
  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
  const words = raw(query).filter((w) => w.length > 1 && !STOP.has(w));
  if (!words.length) return esc(text);
  const re = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
  return esc(text).replace(re, '<mark>$1</mark>');
}

let cached: Promise<Index> | null = null;
export function loadIndex(): Promise<Index> {
  cached ??= fetch('/search-index.json').then((r) => r.json());
  return cached;
}

export function track(term: string, results: number) {
  const g = (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag;
  if (g && term.trim()) g('event', 'search', { search_term: term.trim().slice(0, 100), results });
}
