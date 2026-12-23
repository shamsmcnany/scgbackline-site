import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/products/*.jpg', { eager: true });

/** Product photo by slug (the file name matches the product id). */
export function productImage(id: string): ImageMetadata {
  const hit = files[`../assets/products/${id}.jpg`];
  if (!hit) throw new Error(`No product photo for "${id}" in src/assets/products`);
  return hit.default;
}

/** Photos shot on a background that fills the frame look better cropped than letterboxed. */
const COVER = new Set(['pioneer-cdj-3000-djm-a9-bundle', 'cdj-3000', 'pioneer-djm-a9', 'rockville-rockhaze-700-hazer', 'pioneer-djs-1000']);
export const imageFit = (id: string) => (COVER.has(id) ? 'cover' : 'contain');
