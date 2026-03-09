'use client';
import { useRouter } from 'next/navigation';
import { ProceedToCheckoutButton } from '@/components/shopping-cart/proceed-to-checkout-button';

export function ProceedToCheckout({
  color,
  code,
}: {
  color: string;
  code: string;
}) {
  const router = useRouter();
  return (
    <ProceedToCheckoutButton
      color={color}
      onClick={() => {
        router.push(`/${code}/checkout`);
      }}
    />
  );
}
