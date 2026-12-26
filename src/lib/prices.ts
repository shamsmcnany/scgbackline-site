// Day rates from the Booqable shop's public prices, read once at build time.
//
// Gear on the "Rehearsal blocks" pricing template (Pioneer and AlphaTheta) reports its cheapest tier,
// the 4-hour block at 50% of the day rate, so Booqable's own buttons say "from $62.50". The site leads
// with the day rate instead: these are the numbers it shows until a customer picks dates.
// BLOCK_SHARE and BLOCK_8HR must match that template (4 hours x0.5, 8 hours x0.7).
//
// Prices refresh on every deploy. After changing prices in Booqable, redeploy (or push any change).

const SHOP = 'https://shams-creative-group.booqableshop.com/api/3';
export const BLOCK_SHARE = 0.5;
export const BLOCK_8HR = 0.7;

export interface Price {
  /** Day rate in cents. */
  day: number;
  /** True if 4- and 8-hour rehearsal blocks are offered. */
  blocks: boolean;
}

let cache: Promise<Record<string, Price>> | undefined;

async function load(): Promise<Record<string, Price>> {
  const out: Record<string, Price> = {};
  try {
    for (const kind of ['product_groups', 'bundles']) {
      const res = await fetch(`${SHOP}/${kind}?page%5Bsize%5D=200`);
      if (!res.ok) throw new Error(`${kind}: HTTP ${res.status}`);
      const json = (await res.json()) as { data: { attributes: Record<string, any> }[] };
      for (const { attributes: a } of json.data) {
        // Bundles report no price_type; the Pioneer booth bundles are made only of block-priced gear.
        const blocks = a.price_type === 'structure' || (kind === 'bundles' && String(a.slug).startsWith('pioneer-'));
        const each = Number(a.price_each_in_cents);
        if (!Number.isFinite(each) || each <= 0) continue;
        out[a.slug] = { day: Math.round(blocks ? each / BLOCK_SHARE : each), blocks };
      }
    }
  } catch (err) {
    // A failed fetch must not break the build: the site then shows Booqable's own price text.
    console.warn(`[prices] Could not load Booqable prices: ${(err as Error).message}`);
  }
  return out;
}

export function prices() {
  return (cache ??= load());
}

export async function priceOf(id: string): Promise<Price | undefined> {
  return (await prices())[id];
}

export const money = (cents: number) => {
  const d = cents / 100;
  return Number.isInteger(d) ? `$${d.toLocaleString('en-US')}` : `$${d.toFixed(2)}`;
};
