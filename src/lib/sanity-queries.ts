import { sanityClient } from './sanity';

export type SanityImage = {
  url?: string;
  alt?: string;
};

export type SanityProduct = {
  _id: string;
  title: string;
  slug: string;
  price?: number;
  currency?: string;
  images?: SanityImage[];
  description?: string;
  features?: string[];
  colors?: string[];
  sizes?: string[];
  featured?: boolean;
};

const productFields = `
  _id,
  "title": coalesce(title, name),
  "slug": slug.current,
  price,
  currency,
  "description": coalesce(description, details),
  features,
  colors,
  sizes,
  featured,
  "images": coalesce(images, image)[]{alt, "url": asset->url}
`;

const SANITY_REVALIDATE_SECONDS = 60;

export async function getAllProducts(): Promise<SanityProduct[]> {
  return sanityClient.fetch(
    `*[_type == "product"] | order(_createdAt desc){${productFields}}`,
    {},
    { next: { revalidate: SANITY_REVALIDATE_SECONDS } },
  );
}

export async function getFeaturedProducts(): Promise<SanityProduct[]> {
  return sanityClient.fetch(
    `*[_type == "product" && featured == true] | order(_createdAt desc){${productFields}}`,
    {},
    { next: { revalidate: SANITY_REVALIDATE_SECONDS } },
  );
}

export async function getProductBySlug(
  slug: string,
): Promise<SanityProduct | null> {
  return sanityClient.fetch(
    `*[_type == "product" && slug.current == $slug][0]{${productFields}}`,
    { slug },
    { next: { revalidate: SANITY_REVALIDATE_SECONDS } },
  );
}

export async function getRelatedProducts(
  slug: string,
  limit = 8,
): Promise<SanityProduct[]> {
  return sanityClient.fetch(
    `*[_type == "product" && slug.current != $slug] | order(_createdAt desc)[0...$limit]{${productFields}}`,
    { slug, limit },
    { next: { revalidate: SANITY_REVALIDATE_SECONDS } },
  );
}

export async function getProductsBySlugs(
  slugs: string[],
): Promise<SanityProduct[]> {
  if (slugs.length === 0) return [];
  return sanityClient.fetch(
    `*[_type == "product" && slug.current in $slugs]{${productFields}}`,
    { slugs },
    { next: { revalidate: SANITY_REVALIDATE_SECONDS } },
  );
}
