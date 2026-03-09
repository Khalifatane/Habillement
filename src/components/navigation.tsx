import { ShoppingBagIcon, ShoppingCartIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';
import { Suspense } from 'react';
import { getCart } from '@/lib/actions';

function ShoppingCartNavItemFallback({ href }: { href: string }) {
  return (
    <Link href={href} className="group -m-2 flex items-center p-2">
      <ShoppingCartIcon className="h-6 w-6 flex-shrink-0 text-gray-400 group-hover:text-gray-500" />
      <span className="ml-2 w-3 h-4 rounded text-sm font-medium bg-gray-200" />
    </Link>
  );
}

async function ShoppingCartNavItem({ href }: { href: string }) {
  const cart = await getCart();
  return (
    <Link href={href} className="group -m-2 flex items-center p-2">
      <ShoppingCartIcon className="h-6 w-6 flex-shrink-0 text-gray-400 group-hover:text-gray-500" />
      <span className="ml-2 min-w-3 text-sm font-medium text-gray-700 group-hover:text-gray-800">
        {cart.items.reduce((acc, item) => acc + item.quantity, 0)}
      </span>
    </Link>
  );
}

export function Navigation({ code }: { code: string }) {
  const basePath = `/${code}`;
  const navigation = [
    { label: 'About', href: `${basePath}/about` },
    { label: 'Contact Us', href: `${basePath}/contact-us` },
    { label: 'Products', href: `${basePath}/products` },
  ];

  return (
    <header className="relative bg-white mx-auto max-w-2xl  lg:max-w-7xl">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-24 items-center justify-between max-w-2xl lg:max-w-none mx-auto">
          <div className="flex flex-1 items-center lg:hidden">
            <button type="button" className="-ml-2 rounded-md bg-white p-2">
              <Link
                href={basePath}
                className="lg:flex w-full items-center justify-center"
              >
                <ShoppingBagIcon className="h-6 w-6" />
              </Link>
            </button>
          </div>

          <div className="hidden lg:flex h-full space-x-8">
            <Link
              href={basePath}
              className=" lg:flex w-full items-center justify-center"
            >
              <ShoppingBagIcon className="h-8 w-auto" />
            </Link>

            {navigation.map((page) => (
              <Link
                key={page.label}
                href={page.href}
                className="flex items-center text-sm font-medium text-gray-700 hover:text-gray-800 whitespace-nowrap"
              >
                {page.label}
              </Link>
            ))}
          </div>

          <div className="flex flex-1 items-center justify-end">
            <div className="ml-4 flow-root lg:ml-6">
              <Suspense
                fallback={<ShoppingCartNavItemFallback href={`${basePath}/cart`} />}
              >
                <ShoppingCartNavItem href={`${basePath}/cart`} />
              </Suspense>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
