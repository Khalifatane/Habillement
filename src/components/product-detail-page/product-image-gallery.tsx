'use client';

import clsx from 'clsx';
import Image from 'next/image';

type ProductImage = {
  url?: string;
  alt?: string;
};

export function ProductImageGallery({
  images,
  title,
}: {
  images: ProductImage[];
  title: string;
}) {
  if (images.length === 0) {
    return (
      <div className="mt-8 lg:col-span-7 lg:col-start-1 lg:row-span-3 lg:row-start-1 lg:mt-0">
        <div className="aspect-square w-full rounded-xl border border-gray-200 bg-gray-100" />
      </div>
    );
  }

  return (
    <div className="mt-8 lg:col-span-7 lg:col-start-1 lg:row-span-3 lg:row-start-1 lg:mt-0">
      <div className="grid grid-cols-1 lg:grid-cols-2 lg:grid-rows-3 lg:gap-8">
        {images.map((image, index) => (
          <div
            key={`${image.url || title}-${index}`}
            className={clsx(
              index === 0 ? 'lg:col-span-2 lg:row-span-2' : 'hidden lg:block',
              'rounded-xl border border-gray-200 overflow-hidden',
            )}
          >
            {image.url ? (
              <Image
                src={image.url}
                alt={image.alt || title}
                width={900}
                height={900}
                className="h-full w-full object-cover object-center"
              />
            ) : (
              <div className="h-full w-full bg-gray-100" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
