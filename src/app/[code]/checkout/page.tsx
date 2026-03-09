import { CartProvider } from '@/app/cart/cart-context';
import { CheckoutClient } from '@/app/checkout/checkout-client';
import { getCart } from '@/lib/actions';
import { getProductsBySlugs } from '@/lib/sanity-queries';

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const cart = await getCart();
  const products = await getProductsBySlugs(cart.items.map((item) => item.id));
  const productsBySlug = new Map(
    products.map((product) => [product.slug, product]),
  );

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
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  return (
    <CartProvider items={items} subtotal={subtotal} currency={currency}>
      <CheckoutClient basePath={`/${code}`} />
    </CartProvider>
  );
}
