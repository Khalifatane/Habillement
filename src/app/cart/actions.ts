'use server';

import { redirect } from 'next/navigation';
import { getCart } from '@/lib/actions';
import { createOrder } from '@/lib/orders';
import { initializePaystack } from '@/lib/paystack';
import { getProductsBySlugs } from '@/lib/sanity-queries';
import { buildWhatsAppMessage } from '@/lib/whatsapp';

type CheckoutInput = {
  email: string;
  shipping: {
    deliveryMethod: 'pickup' | 'local';
    fullName: string;
    address: string;
    city: string;
    district: string;
    pointRelais?: string;
    shippingCost?: number;
  };
};

const districtCosts: Record<string, number> = {
  Bango: 2000,
  'Goxu Mbaacc (Goxumbac)': 2000,
  'Ngallèle': 2000,
  Sanar: 2000,
  'Eaux Claires – Diaminar': 1000,
  Pikine: 1000,
  'Guet-Ndar': 500,
  'Ndar-Toute': 500,
  Diamaguène: 500,
  'Léona': 500,
  Balacoss: 500,
  'Médina Course': 500,
  Nord: 500,
  Sud: 500,
  Corniche: 500,
  'Médina Darou': 500,
  Marmiyal: 500,
  'Cité Niakh': 500,
};

function getBaseUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return 'http://localhost:3000';
}

function isEmailValid(email: string) {
  return /^\S+@\S+\.\S+$/.test(email);
}

function isShippingValid(shipping: CheckoutInput['shipping']) {
  return (
    !!shipping.fullName.trim() &&
    !!shipping.address.trim() &&
    !!shipping.city.trim() &&
    (shipping.deliveryMethod === 'pickup' || !!shipping.district.trim())
  );
}

async function buildOrderPayload(email: string, shipping: CheckoutInput['shipping']) {
  const cart = await getCart();
  if (!cart.items.length) {
    throw new Error('Cart is empty');
  }

  const products = await getProductsBySlugs(cart.items.map((item) => item.id));
  const productsBySlug = new Map(products.map((product) => [product.slug, product]));

  const items = cart.items.map((item) => {
    const product = productsBySlug.get(item.id);
    const price = typeof product?.price === 'number' ? product.price : 20;
    const currency = product?.currency || 'USD';
    return {
      id: item.id,
      title: product?.title || 'Product',
      price,
      currency,
      quantity: item.quantity,
      color: item.color,
      size: item.size,
      imageUrl: product?.images?.[0]?.url,
      imageAlt: product?.images?.[0]?.alt,
    };
  });

  const currency = items[0]?.currency || 'USD';
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const districtRate = districtCosts[shipping.district];
  if (shipping.deliveryMethod === 'local' && !districtRate) {
    throw new Error('Invalid district selection');
  }
  const shippingCost =
    shipping.deliveryMethod === 'pickup' ? 0 : districtRate ?? 0;
  const total = subtotal + shippingCost;

  return {
    items,
    subtotal,
    currency,
    email,
    shipping: {
      ...shipping,
      shippingCost,
    },
    shippingCost,
    total,
  };
}

export async function createCodOrder(input: CheckoutInput) {
  if (!isEmailValid(input.email)) {
    throw new Error('Invalid email address');
  }
  if (!isShippingValid(input.shipping)) {
    throw new Error('Invalid shipping details');
  }

  const payload = await buildOrderPayload(input.email, input.shipping);
  const order = createOrder({
    ...payload,
    paymentMethod: 'cod',
    paymentStatus: 'cod',
  });

  return {
    orderId: order.id,
    whatsappMessage: buildWhatsAppMessage(order),
  };
}

export async function startPaystackCheckout(input: CheckoutInput) {
  if (!isEmailValid(input.email)) {
    throw new Error('Invalid email address');
  }
  if (!isShippingValid(input.shipping)) {
    throw new Error('Invalid shipping details');
  }

  const payload = await buildOrderPayload(input.email, input.shipping);
  const order = createOrder({
    ...payload,
    paymentMethod: 'paystack',
    paymentStatus: 'pending',
  });

  const amount = Math.round(payload.total * 100);
  const callbackUrl = `${getBaseUrl()}/order/success/${order.id}`;

  const paystack = await initializePaystack({
    email: payload.email,
    amount,
    currency: payload.currency,
    reference: order.id,
    callbackUrl,
    metadata: {
      orderId: order.id,
      deliveryMethod: payload.shipping.deliveryMethod,
      shippingCost: payload.shippingCost,
      total: payload.total,
    },
  });

  redirect(paystack.authorization_url);
}
