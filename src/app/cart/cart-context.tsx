'use client';

import { createContext, useContext } from 'react';

export type CheckoutCartItem = {
  id: string;
  title: string;
  price: number;
  currency: string;
  quantity: number;
  color?: string;
  size?: string;
  imageUrl?: string;
  imageAlt?: string;
};

type CartContextValue = {
  items: CheckoutCartItem[];
  subtotal: number;
  currency: string;
};

const CartContext = createContext<CartContextValue>({
  items: [],
  subtotal: 0,
  currency: 'USD',
});

export function CartProvider({
  items,
  subtotal,
  currency,
  children,
}: CartContextValue & { children: React.ReactNode }) {
  return (
    <CartContext.Provider value={{ items, subtotal, currency }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
