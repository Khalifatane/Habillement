'use client';
import { motion } from 'motion/react';
import Image from 'next/image';
import Link from 'next/link';
import type { CartItem } from '@/components/utils/cart-types';
import type { SanityProduct } from '@/lib/sanity-queries';
import { ShoppingCartRemoveButton } from './shopping-cart-remove-button';

export function EmptyShoppingCartItem() {
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.2 }}
      className="py-6 text-center text-gray-500"
    >
      Your cart is empty.{' '}
      <Link href="/" className="text-blue-600 hover:text-blue-500">
        Continue shopping
      </Link>
    </motion.li>
  );
}

export function ShoppingCartItem({
  item,
  product,
}: {
  item: CartItem;
  product?: SanityProduct;
}) {
  const image = product?.images?.[0];
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.2 }}
      className="flex py-6"
    >
      <div className="flex-shrink-0 size-24 overflow-hidden rounded-xl border border-gray-200 bg-gray-100">
        {image?.url ? (
          <Image
            src={image.url}
            alt={image.alt || product?.title || 'Product image'}
            className="h-full w-full object-cover object-center"
            width={96}
            height={96}
          />
        ) : (
          <div className="h-full w-full bg-gray-200" />
        )}
      </div>

      <div className="ml-4 flex flex-1 flex-col">
        <div>
          <div className="flex justify-between text-base font-semibold text-gray-900">
            <div className="flex items-baseline gap-2">
              <h3>{product?.title || 'Product'}</h3>
              <span className="text-sm font-normal text-gray-500">
                {item.color} — {item.size}
              </span>
            </div>
            {typeof product?.price === 'number' ? (
              <p className="ml-4">
                {product.price.toFixed(2)} {product.currency || 'USD'}
              </p>
            ) : (
              <p className="ml-4">20.00 USD</p>
            )}
          </div>
        </div>
        <div className="flex flex-1 items-end justify-between text-sm">
          <div className="inline-flex h-12 items-center gap-3 rounded-full border border-gray-200 px-4 text-xs text-gray-600">
            <span className="text-gray-400">-</span>
            <span className="min-w-4 text-center text-sm font-semibold text-gray-900">
              {item.quantity}
            </span>
            <span className="text-gray-400">+</span>
          </div>
          <div className="flex">
            <ShoppingCartRemoveButton item={item} />
          </div>
        </div>
      </div>
    </motion.li>
  );
}
