import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const CART_COOKIE = 'cart-id';
const CART_MAX_AGE = 60 * 60 * 24 * 30;

export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  const cartId = request.cookies.get(CART_COOKIE)?.value;

  if (!cartId) {
    response.cookies.set({
      name: CART_COOKIE,
      value: crypto.randomUUID(),
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: CART_MAX_AGE,
    });
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
