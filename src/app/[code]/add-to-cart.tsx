'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { AddToCartButton } from '@/components/product-detail-page/add-to-cart-button';
import { useProductDetailPageContext } from '@/components/utils/product-detail-page-context';
import { addToCart } from '@/lib/actions';

export function AddToCart({
  code,
  productId,
}: {
  code: string;
  productId: string;
}) {
  const router = useRouter();
  const { color, size } = useProductDetailPageContext();
  const [isLoading, setIsLoading] = useState(false);

  return (
    <AddToCartButton
      isLoading={isLoading}
      onClick={async () => {
        setIsLoading(true);
        try {
          await addToCart({ id: productId, color, size, quantity: 1 });
          router.push(`/${code}/cart`);
        } catch (error) {
          toast.error('Unable to add to cart', {
            description:
              error instanceof Error
                ? error.message
                : 'Please try again.',
          });
          setIsLoading(false);
        }
      }}
    />
  );
}
