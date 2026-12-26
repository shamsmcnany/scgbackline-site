// Builds the printable rate card from live Booqable prices.
//
//   npm run ratecard
//
// Writes public/rate-card.pdf (served at /rate-card) and src/assets/rate-card-thumb.png
// (the thumbnail on the site). Run it after changing prices or products in Booqable,
// then commit both files. Layout and names live in this file.
//
// Needs a Chromium: set CHROMIUM_PATH, or install one with `npx playwright-core install chromium`.
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { mkdtempSync } from 'node:fs';
import os from 'node:os';
import { writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SHOP = 'https://shams-creative-group.booqableshop.com/api/3';
const W = 1080, H = 1398; // US Letter proportions
const BLOCK_SHARE = 0.5;

// Sections, in order. span = columns out of 8. Products use their Booqable slug.
const ROWS = [
  [['DJ booth bundles', 8, [
    ['pioneer-cdj-3000-djm-a9-bundle', '2× CDJ-3000 + DJM-A9'],
    ['pioneer-cdj-3000-djm-v10-bundle', '2× CDJ-3000 + DJM-V10'],
    ['pioneer-cdj-3000-x4-djm-a9-bundle', '4× CDJ-3000 + DJM-A9'],
    ['pioneer-cdj-3000-x4-djm-v10-bundle', '4× CDJ-3000 + DJM-V10'],
  ], 2]],
  [['Players, mixers & all-in-ones', 8, [
    ['cdj-3000', 'Pioneer CDJ-3000'], ['pioneer-djm-a9', 'Pioneer DJM-A9'], ['pioneer-djm-v10-mixer', 'Pioneer DJM-V10'],
    ['pioneer-dj-750', 'Pioneer DJM-750'], ['pioneer-xdj-az', 'Pioneer XDJ-AZ'], ['pioneer-xdj-rx3', 'Pioneer XDJ-RX3'],
    ['pioneer-plx1000', 'Pioneer PLX1000 Turntable'], ['pioneer-djs-1000', 'Pioneer DJS-1000'],
  ]]],
  [['DJ add-ons', 6, [
    ['pioneer-rmx1000', 'Pioneer RMX-1000'], ['alphatheta-rmx-ignite', 'AlphaTheta RMX-IGNITE'], ['pioneer-ddj-flx4', 'Pioneer DDJ-FLX4'],
    ['akai-apc-40', 'Akai APC40 mkII'], ['netgear-m4250-10g2xf-poe-network-switch', 'Pro DJ Link Switch'], ['m-audio-bx8', 'M-Audio BX8 Monitor'],
  ]], ['Lighting & FX', 2, [['shehds-3w-ilda-laser', '3W ILDA Laser'], ['rockville-rockhaze-700-hazer', 'Rockville Hazer']]]],
  [['Speakers & subs', 8, [
    ['evolve-50m-portable-speaker-system', 'EV Evolve 50M Column PA'], ['electro-voice-elx-200-12-powered-speaker-pair', 'EV ELX200-12P (Pair)'],
    ['electro-voice-elx-200-18-powered-sub-speaker-pair', 'EV ELX200-18SP Sub (Pair)'], ['electro-voice-elx-200', 'EV ELX200-18SP Sub'],
    ['jbl-eon710-pair', 'JBL EON710 (Pair)'], ['jbl-eon712-12-powered-speaker', 'JBL EON712'], ['jbl-eon710-10-powered-speaker', 'JBL EON710'], ['k8-speaker', 'QSC K8'],
  ]]],
  [['Mics & audio mixers', 6, [
    ['phoenix-pro-2-channel-wireless-mic-package', 'Phenyx Pro Wireless (2 Mics)'], ['shure-sm58-microphone', 'Shure SM58'], ['electro-voice-nd76-mic', 'EV ND76 Mic'],
    ['mackie-profx12v3-mixer', 'Mackie ProFX12v3 Mixer'], ['behringer-flow-8-mixer', 'Behringer Flow 8 Mixer'], ['radial-engineering-lx-2-line-spliter-direct-box', 'Radial LX-2 Splitter / DI'],
  ]], ['SERVICES', 2]],
  [['Tables & stands', 6, [
    ['6-standard-dj-tabe', "8'×4' Stage Deck Table"], ['prox-dj-portable-z-table-mk2', 'ProX Z-Table MK2'], ['rockville-rtbl4-60-table', 'Rockville 60" DJ Table'],
    ['liquid-stands-dj-table', 'Liquid Stands DJ Table'], ['gator-frameworks-lift-assisted-speaker-poles-pair', 'Gator Speaker Poles (Pair)'], ['pa-speaker-stand', 'Tripod Speaker Stand'],
  ]], ['GOOD_TO_KNOW', 2]],
];
const SERVICES = [['Delivery & setup', 'Quoted by distance'], ['On-site DJ tech', 'Quoted per show'], ['Weekend & weekly', 'Discounted rates'], ['Practice blocks (most Pioneer)', '4 hr 50% · 8 hr 70%']];
const GOOD_TO_KNOW = ['Cables, power &amp; Pro DJ Link included', 'Refundable deposit at checkout', 'Photo ID &amp; rental agreement', 'Free cancellation 48 hrs out'];

async function prices() {
  const out = {};
  for (const kind of ['product_groups', 'bundles']) {
    const res = await fetch(`${SHOP}/${kind}?page%5Bsize%5D=200`);
    if (!res.ok) throw new Error(`${kind}: HTTP ${res.status}`);
    for (const d of (await res.json()).data) {
      const a = d.attributes;
      // Products on the "Rehearsal blocks" template report their cheapest tier (4 hours = 50% of the
      // day rate), so double it to print the day rate. Bundles built from them do the same.
      // Keep BLOCK_SHARE in step with that template's 4-hour multiplier.
      // Bundles report no price_type; the Pioneer booth bundles are made only of block-priced gear.
      const blocks = a.price_type === 'structure' || (kind === 'bundles' && a.slug.startsWith('pioneer-'));
      out[a.slug] = blocks ? Math.round(a.price_each_in_cents / BLOCK_SHARE) : a.price_each_in_cents;
    }
  }
  return out;
}
const money = (c) => { const d = c / 100; return Number.isInteger(d) ? `$${d.toLocaleString('en-US')}` : `$${d.toFixed(2)}`; };
const fileUrl = (p) => pathToFileURL(p).href;
// Photos are shrunk to print size first, so the PDF stays small.
const TMP = mkdtempSync(path.join(os.tmpdir(), 'rate-card-'));
const small = {};
async function prepImages(ids) {
  for (const id of ids) {
    const cropped = path.join(ROOT, 'scripts/rate-card/img', `${id}.jpg`);
    const src = existsSync(cropped) ? cropped : path.join(ROOT, 'src/assets/products', `${id}.jpg`);
    const out = path.join(TMP, `${id}.jpg`);
    await sharp(src).resize(560, 560, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 82 }).toFile(out);
    small[id] = fileUrl(out);
  }
}
const img = (id) => small[id];
const font = (pkg, file) => fileUrl(path.join(ROOT, 'node_modules/@fontsource', pkg, 'files', file));
const esc = (s) => s.replace(/&(?!amp;)/g, '&amp;').replace(/</g, '&lt;');

function html(P) {
  const missing = [];
  const tile = ([id, name], span) => {
    if (P[id] == null) missing.push(id);
    return `<div class="t" style="grid-column:span ${span}"><div class="im${span > 1 ? ' wide' : ''}"><img src="${img(id)}" alt=""></div><p class="n">${esc(name)}</p><p class="p">${money(P[id] ?? 0)}<span>/day</span></p></div>`;
  };
  let body = '';
  for (const row of ROWS) for (const [title, n, items, span = 1] of row) {
    if (title === 'SERVICES') body += `<div class="sec" style="grid-column:span ${n}"><h2>Services</h2><div class="svc">${SERVICES.map(([a, b]) => `<div><p class="n">${esc(a)}</p><p class="s">${b}</p></div>`).join('')}</div></div>`;
    else if (title === 'GOOD_TO_KNOW') body += `<div class="sec" style="grid-column:span ${n}"><h2>Good to know</h2><ul class="note">${GOOD_TO_KNOW.map((x) => `<li>${x}</li>`).join('')}</ul></div>`;
    else body += `<div class="sec" style="grid-column:span ${n}"><h2>${esc(title)}</h2><div class="g" style="grid-template-columns:repeat(${n},1fr)">${items.map((i) => tile(i, span)).join('')}</div></div>`;
  }
  if (missing.length) throw new Error(`No Booqable price for: ${missing.join(', ')}`);
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:'Barlow Condensed';font-weight:700;src:url(${font('barlow-condensed', 'barlow-condensed-latin-700-normal.woff2')})}
@font-face{font-family:'Barlow Condensed';font-weight:800;src:url(${font('barlow-condensed', 'barlow-condensed-latin-800-normal.woff2')})}
@font-face{font-family:Barlow;font-weight:500;src:url(${font('barlow', 'barlow-latin-500-normal.woff2')})}
@font-face{font-family:Barlow;font-weight:600;src:url(${font('barlow', 'barlow-latin-600-normal.woff2')})}
@font-face{font-family:'IBM Plex Mono';font-weight:500;src:url(${font('ibm-plex-mono', 'ibm-plex-mono-latin-500-normal.woff2')})}
@font-face{font-family:'IBM Plex Mono';font-weight:600;src:url(${font('ibm-plex-mono', 'ibm-plex-mono-latin-600-normal.woff2')})}
@page{size:letter;margin:0}
html,body{margin:0;background:#fff}
.rc{width:${W}px;height:${H}px;box-sizing:border-box;color:#111;font-family:Barlow,sans-serif;padding:30px 36px 0;display:flex;flex-direction:column}
.top{display:flex;align-items:flex-end;justify-content:space-between;padding-bottom:14px;border-bottom:4px solid #111}
.top img{height:44px;display:block}
.top h1{margin:0;font-family:'Barlow Condensed';font-weight:800;font-size:54px;text-transform:uppercase;line-height:.9;text-align:right}
.top p{margin:6px 0 0;font-family:'IBM Plex Mono';font-size:12px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;text-align:right;color:#555}
.top p b{color:#111}
.grid{display:grid;grid-template-columns:repeat(8,1fr);column-gap:10px;row-gap:12px;margin-top:14px}
h2{margin:0 0 7px;padding-bottom:4px;border-bottom:2px solid #F2B544;font-family:'Barlow Condensed';font-weight:800;font-size:18px;line-height:1;text-transform:uppercase;letter-spacing:.04em}
.g{display:grid;gap:10px}
.t{min-width:0}
.im{aspect-ratio:6/5;display:flex;align-items:center;justify-content:center;overflow:hidden}
.im.wide{aspect-ratio:2.5/1}
.im img{width:94%;height:94%;object-fit:contain}
.im.wide img{width:90%;height:84%}
.n{margin:5px 0 1px;font-weight:600;font-size:12px;line-height:1.15;min-height:28px}
.p{margin:0;font-family:'IBM Plex Mono';font-weight:600;font-size:14px}
.p span{font-size:10px;font-weight:500;color:#666;margin-left:2px}
.svc>div{border-left:3px solid #F2B544;padding:3px 0 3px 8px;margin-bottom:8px}
.svc .n{min-height:0;margin:0}
.s{margin:1px 0 0;font-family:'IBM Plex Mono';font-size:11px;color:#444}
.note{margin:0;padding:0;list-style:none;font-size:12.5px;font-weight:500;line-height:1.3}
.note li{padding:5px 0;border-bottom:1px solid #E6E3DC}
.foot{margin-top:auto;margin-bottom:26px;padding-top:12px;border-top:4px solid #111;display:flex;justify-content:space-between;align-items:center;font-size:13px;color:#333}
.foot b{font-family:'Barlow Condensed';font-weight:800;font-size:26px;color:#111;letter-spacing:.02em;display:block;line-height:1}
.foot .ph{font-family:'IBM Plex Mono';font-weight:600;font-size:20px;color:#111}
</style></head><body><div class="rc">
<div class="top"><img src="${fileUrl(path.join(ROOT, 'src/assets/brand/logo-dark.png'))}" alt="SCG Rentals"><div><h1>Rental rates</h1><p><b>Daily rates</b> · Nashville, TN</p></div></div>
<div class="grid">${body}</div>
<div class="foot"><div><b>SCGBACKLINE.COM</b>Pickup in West Nashville · Delivery &amp; setup across Middle Tennessee</div><div style="text-align:right">Call or text<br><span class="ph">629-215-4151</span></div></div>
</div></body></html>`;
}

const P = await prices();
await prepImages(ROWS.flat().flatMap((sec) => (Array.isArray(sec[2]) ? sec[2].map(([id]) => id) : [])));
const page_html = html(P);
const tmp = path.join(ROOT, 'scripts/rate-card/.rate-card.html');
writeFileSync(tmp, page_html);
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
await page.goto(fileUrl(tmp));
await page.evaluate(() => document.fonts.ready);
await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0));
const overflow = await page.evaluate(() => document.querySelector('.rc').scrollHeight);
if (overflow > 1398) throw new Error(`Layout runs over one page (${overflow}px tall)`);
// US Letter is 816 x 1056 CSS px, so the 1080 px card prints at 75.5%.
await page.pdf({ path: path.join(ROOT, 'public/rate-card.pdf'), format: 'Letter', scale: 0.755, margin: { top: 0, right: 0, bottom: 0, left: 0 }, printBackground: true });
await page.screenshot({ path: path.join(ROOT, 'src/assets/rate-card-thumb.png') });
await browser.close();
console.log('Wrote public/rate-card.pdf and src/assets/rate-card-thumb.png');
