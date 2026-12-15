import { SITE } from '../data/site';

// Structured data (schema.org) so Google understands the business and each product.

export const localBusiness = () => ({
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  '@id': `${SITE.url}/#business`,
  name: SITE.name,
  legalName: SITE.legalName,
  url: SITE.url,
  telephone: SITE.phone,
  email: SITE.email,
  image: `${SITE.url}/favicon.png`,
  address: { '@type': 'PostalAddress', addressLocality: SITE.city, addressRegion: SITE.region, addressCountry: 'US' },
  areaServed: [{ '@type': 'City', name: 'Nashville' }, { '@type': 'AdministrativeArea', name: 'Middle Tennessee' }],
  sameAs: [SITE.instagram],
});

export const productLd = (p: { id: string; name: string; description: string; image: string; brand?: string }) => ({
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: p.name,
  description: p.description,
  image: new URL(p.image, SITE.url).href,
  url: `${SITE.url}/products/${p.id}`,
  ...(p.brand ? { brand: { '@type': 'Brand', name: p.brand } } : {}),
});

export const breadcrumbs = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: `${SITE.url}${it.path}` })),
});

export const faqLd = (items: { q: string; a: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

const BRANDS = ['Pioneer', 'JBL', 'QSC', 'Electro-Voice', 'Shure', 'Behringer', 'Akai', 'M-Audio', 'Radial', 'Rockville', 'SHEHDS', 'Phenyx Pro', 'Liquid Stands'];
export const brandOf = (name: string) => BRANDS.find((b) => name.toLowerCase().startsWith(b.toLowerCase().replace('-', '')) || name.toLowerCase().startsWith(b.toLowerCase())) ?? (name.startsWith('Evolve') ? 'Electro-Voice' : name.startsWith('Electro-voice') ? 'Electro-Voice' : undefined);
