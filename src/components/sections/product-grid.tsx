import Image from 'next/image';
import Link from 'next/link';
import type { SanityProduct } from '@/lib/sanity-queries';

export function ProductGrid({
  title,
  products,
  basePath,
}: {
  title?: string;
  products: SanityProduct[];
  basePath: string;
}) {
  if (products.length === 0) {
    return null;
  }

  return (
    <section className="mb-16">
      {title ? (
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-medium text-gray-900">{title}</h2>
        </div>
      ) : null}
      <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => {
          const image = product.images?.[0];
          return (
            <Link
              key={product._id}
              href={`${basePath}/product/${product.slug}`}
              className="group"
            >
              <div className="aspect-square w-full overflow-hidden rounded-lg bg-gray-100">
                {image?.url ? (
                  <Image
                    src={image.url}
                    alt={image.alt || product.title}
                    width={600}
                    height={600}
                    className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                ) : (
                  <div className="h-full w-full bg-gray-200" />
                )}
              </div>
              <div className="mt-4 flex items-center justify-between">
                <h3 className="text-sm font-medium text-gray-900">
                  {product.title}
                </h3>
                {typeof product.price === 'number' ? (
                  <p className="text-sm font-medium text-gray-900">
                    {product.price.toFixed(2)} {product.currency || 'USD'}
                  </p>
                ) : null}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
