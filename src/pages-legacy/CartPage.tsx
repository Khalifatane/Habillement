import { Main } from '@/components/main';
import { CartItem } from '@/components/shopping-cart/cart-item';
import { CartSummary } from '@/components/shopping-cart/cart-summary';
import { useCart } from '@/components/utils/cart-context';
import { ShoppingBagIcon } from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';

export function CartPage() {
  const { cart } = useCart();

  if (cart.items.length === 0) {
    return (
      <Main>
        <div className="flex flex-col items-center justify-center py-24">
          <ShoppingBagIcon className="h-16 w-16 text-gray-300 mb-4" />
          <h2 className="text-2xl font-medium text-gray-900 mb-2">
            Your cart is empty
          </h2>
          <p className="text-gray-500 mb-6">
            Looks like you haven't added anything to your cart yet.
          </p>
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md border border-transparent bg-blue-600 px-6 py-3 text-base font-medium text-white shadow-sm hover:bg-blue-700 transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </Main>
    );
  }

  return (
    <Main>
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-24 lg:max-w-7xl lg:px-8">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
          Shopping Cart
        </h1>

        <div className="mt-12 lg:grid lg:grid-cols-12 lg:items-start lg:gap-x-12 xl:gap-x-16">
          <section aria-labelledby="cart-heading" className="lg:col-span-7">
            <h2 id="cart-heading" className="sr-only">
              Items in your shopping cart
            </h2>

            <ul
              role="list"
              className="divide-y divide-gray-200 border-b border-t border-gray-200"
            >
              {cart.items.map((item, index) => (
                <CartItem key={`${item.id}-${item.color}-${item.size}-${index}`} item={item} />
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="summary-heading"
            className="mt-16 rounded-lg bg-gray-50 lg:col-span-5 lg:mt-0"
          >
            <h2
              id="summary-heading"
              className="border-b border-gray-200 px-4 py-3 text-lg font-medium text-gray-900 sm:px-6"
            >
              Order Summary
            </h2>
            <CartSummary />
          </section>
        </div>
      </div>
    </Main>
  );
}
