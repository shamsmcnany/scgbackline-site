# scgbackline.com

The SCG Backline Rentals website: an Astro (TypeScript) static site hosted on Vercel, with Booqable handling inventory, pricing, availability, cart and checkout.

## Where things live

| What | File |
| --- | --- |
| Products (name, copy, features, what's included, collection, SEO title and description) | `src/data/products.json` |
| Product photos (file name = product id) | `src/assets/products/` |
| Business details, collections, event pages, FAQ | `src/data/site.ts` |
| About and privacy text | `src/data/pages.json` |
| Page templates | `src/pages/` |
| Redirects, headers | `vercel.json` |
| Snapshot of the old site, for SEO checks | `docs/seo-baseline/` |

A product's `id` is both its URL (`/products/<id>`) and its Booqable product ID. Prices and availability always come from Booqable.

## Work on it

```sh
npm install
npm run dev      # local preview
npm run build    # type-check and build to dist/
```

Every push to `main` deploys on Vercel; other branches get preview links.
