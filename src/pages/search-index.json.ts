import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { getImage } from 'astro:assets';
import { COLLECTIONS, FAQ, type CollectionId } from '../data/site';
import { productImage, imageFit } from '../lib/images';
import { COLLECTION_TERMS, PRODUCT_TERMS, POPULAR } from '../lib/search-terms';

/** Small JSON file the search box downloads the first time someone opens it. */
export const GET: APIRoute = async () => {
  const products = await getCollection('products');
  const items = [];

  for (const p of products) {
    const d = p.data;
    const img = await getImage({ src: productImage(p.id), width: 96, format: 'webp' });
    items.push({
      t: 'p',
      id: p.id,
      name: d.name,
      url: `/products/${p.id}`,
      sub: COLLECTIONS[d.collection as CollectionId].name,
      img: img.src,
      fit: imageFit(p.id),
      bundle: !!d.bundle,
      col: d.collection,
      kw: [PRODUCT_TERMS[p.id] ?? '', COLLECTION_TERMS[d.collection as CollectionId]].join(' '),
      body: [d.summary, d.features.join(' '), d.includes.join(' ')].join(' '),
    });
  }

  for (const id of Object.keys(COLLECTION_TERMS) as CollectionId[]) {
    items.push({
      t: 'c',
      id,
      name: COLLECTIONS[id].name,
      url: `/collections/${id}`,
      sub: `${products.filter((p) => p.data.collection === id).length} items`,
      kw: COLLECTION_TERMS[id],
      body: '',
    });
  }

  items.push({
    t: 'c', id: 'cdj-practice-rental', name: 'CDJ practice rental', url: '/cdj-practice-rental', sub: '4 and 8 hour blocks',
    kw: 'practice practise rehearsal rehearse hourly hours half day block studio room learn cdj cdjs', body: '',
  });

  FAQ.forEach((f, i) => {
    items.push({ t: 'f', id: `faq-${i + 1}`, name: f.q, url: `/faq#faq-${i + 1}`, sub: f.a, kw: '', body: f.a });
  });

  return new Response(JSON.stringify({ items, popular: POPULAR }), {
    headers: { 'Content-Type': 'application/json' },
  });
};
