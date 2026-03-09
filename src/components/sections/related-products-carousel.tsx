'use client';

import { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import type { SanityProduct } from '@/lib/sanity-queries';

export function RelatedProductsCarousel({
  title,
  products,
  basePath,
}: {
  title?: string;
  products: SanityProduct[];
  basePath: string;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  if (products.length === 0) return null;

  const scrollBy = (direction: 'left' | 'right') => {
    const node = scrollerRef.current;
    if (!node) return;
    const amount = node.clientWidth * 0.9;
    node.scrollBy({
      left: direction === 'left' ? -amount : amount,
      behavior: 'smooth',
    });
  };

  return (
    <section className="mt-8">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-medium text-gray-900">
          {title ?? 'You may also like'}
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollBy('left')}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:bg-gray-50"
            aria-label="Scroll left"
          >
            <ChevronLeftIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy('right')}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:bg-gray-50"
            aria-label="Scroll right"
          >
            <ChevronRightIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="mt-6 flex gap-6 overflow-x-auto scroll-smooth pb-2"
        style={{ scrollSnapType: 'x mandatory' }}
      >
        {products.map((product) => {
          const image = product.images?.[0];
          return (
            <Link
              key={product._id}
              href={`${basePath}/product/${product.slug}`}
              className="min-w-[220px] max-w-[240px] flex-1 snap-start"
            >
              <div className="aspect-square w-full overflow-hidden rounded-lg bg-gray-100">
                {image?.url ? (
                  <Image
                    src={image.url}
                    alt={image.alt || product.title}
                    width={400}
                    height={400}
                    className="h-full w-full object-cover object-center transition-transform duration-300 hover:scale-[1.02]"
                  />
                ) : (
                  <div className="h-full w-full bg-gray-200" />
                )}
              </div>
              <div className="mt-3 flex items-center justify-between">
                <p className="text-sm font-medium text-gray-900">
                  {product.title}
                </p>
                {typeof product.price === 'number' ? (
                  <p className="text-sm text-gray-900">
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
