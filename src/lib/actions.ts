'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import type { Cart, CartItem } from '@/components/utils/cart-types';
import { delayFlag } from '@/flags';
import { getCartId } from './get-cart-id';

// Using a fallback here so we don't need to make the BACKEND_URL part of the env,
// which makes using the template easy..
const BACKEND_URL =
  process.env.BACKEND_URL || 'https://shirt-shop-api.labs.vercel.dev';
const EMPTY_CART: Cart = { items: [] };

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== 'object') return false;
  const item = value as CartItem;
  return (
    typeof item.id === 'string' &&
    typeof item.color === 'string' &&
    typeof item.size === 'string' &&
    typeof item.quantity === 'number'
  );
}

function normalizeCart(value: unknown): Cart {
  if (!value || typeof value !== 'object') return EMPTY_CART;
  const items = (value as Cart).items;
  if (!Array.isArray(items)) return EMPTY_CART;
  return { items: items.filter(isCartItem) };
}

async function assertOk(res: Response) {
  if (res.ok) return;
  const body = await res.text();
  throw new Error(
    `Cart request failed (${res.status} ${res.statusText}): ${body || 'No body'}`,
  );
}

export async function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getCart(): Promise<Cart> {
  const cartId = await getCartId();
  const delayMs = await delayFlag();
  await delay(delayMs);
  try {
    const res = await fetch(`${BACKEND_URL}/api/cart/${cartId.value}`, {
      cache: 'no-store',
    });
    await assertOk(res);
    const data = await res.json();
    return normalizeCart(data);
  } catch {
    return EMPTY_CART;
  }
}

export async function addToCart(item: CartItem) {
  const cartId = await getCartId();
  if (cartId.isFresh) {
    cookies().set('cart-id', cartId.value, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  const res = await fetch(`${BACKEND_URL}/api/cart/${cartId.value}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(item),
  });
  await assertOk(res);
  revalidatePath('/cart');
}

export async function removeFromCart(item: CartItem) {
  const cartId = await getCartId();
  if (cartId.isFresh) {
    cookies().set('cart-id', cartId.value, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  const res = await fetch(`${BACKEND_URL}/api/cart/${cartId.value}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(item),
  });
  await assertOk(res);
  revalidatePath('/cart');
}
