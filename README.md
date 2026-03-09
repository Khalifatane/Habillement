# Linguere Project Overview

## Summary

This project is a Next.js App Router ecommerce app using feature flags, Sanity for catalog data, a cart API backend, Paystack for payments, and WhatsApp/Twilio for notifications. The App Router lives under `src/app`, with shared UI in `src/components` and supporting logic in `src/lib` and `src/services`.

## Project Structure (src, depth 3)

```text
|-- app
|   |-- [code]
|   |   |-- about
|   |   |   \-- page.tsx
|   |   |-- add-to-cart.tsx
|   |   |-- cart
|   |   |   |-- order-summary.tsx
|   |   |   |-- page.tsx
|   |   |   \-- proceed-to-checkout.tsx
|   |   |-- checkout
|   |   |   \-- page.tsx
|   |   |-- contact-us
|   |   |   \-- page.tsx
|   |   |-- layout.tsx
|   |   |-- page.tsx
|   |   |-- product
|   |   |   \-- [slug]
|   |   \-- products
|   |       \-- page.tsx
|   |-- cart
|   |   |-- actions.ts
|   |   \-- cart-context.tsx
|   |-- checkout
|   |   |-- checkout-client.tsx
|   |   \-- page.tsx
|   |-- favicon.ico
|   |-- free-delivery.tsx
|   |-- globals.css
|   |-- layout.tsx
|   |-- order
|   |   \-- success
|   |       \-- [id]
|   |-- page.tsx
|   \-- summer-sale.tsx
|-- App.legacy.css
|-- App.legacy.tsx
|-- components
|   |-- banners
|   |   |-- examples-banner.tsx
|   |   |-- free-delivery-banner.tsx
|   |   \-- summer-sale-banner.tsx
|   |-- dev-tools.tsx
|   |-- footer.tsx
|   |-- image-gallery.tsx
|   |-- main.tsx
|   |-- navigation.tsx
|   |-- product-detail-page
|   |   |-- add-to-cart-button.tsx
|   |   |-- color-picker.tsx
|   |   |-- product-details.tsx
|   |   |-- product-header.tsx
|   |   |-- product-image-gallery.tsx
|   |   |-- product-reviews.tsx
|   |   \-- size-picker.tsx
|   |-- sections
|   |   |-- product-grid.tsx
|   |   \-- related-products-carousel.tsx
|   |-- shopping-cart
|   |   |-- order-summary-section.tsx
|   |   |-- proceed-to-checkout-button.tsx
|   |   |-- shopping-cart.tsx
|   |   |-- shopping-cart-item.tsx
|   |   |-- shopping-cart-list.tsx
|   |   \-- shopping-cart-remove-button.tsx
|   \-- utils
|       |-- cart-types.ts
|       |-- images.ts
|       \-- product-detail-page-context.tsx
|-- flags.ts
|-- hooks
|   \-- use-mobile.ts
|-- index.legacy.css
|-- lib
|   |-- actions.ts
|   |-- flags-secret.ts
|   |-- get-cart-id.ts
|   |-- get-stable-id.ts
|   |-- identify.ts
|   |-- orders.ts
|   |-- paystack.ts
|   |-- sanity.ts
|   |-- sanity-queries.ts
|   \-- whatsapp.ts
|-- main.legacy.tsx
|-- pages-legacy
|   |-- CartPage.tsx
|   \-- ProductPage.tsx
|-- services
|   \-- checkout
|       \-- index.ts
\-- types
    \-- index.ts
```

## Routing Structure (Next.js App Router)

1. `/` -> `src/app/page.tsx`
1. `/checkout` -> `src/app/checkout/page.tsx`
1. `/{code}` -> `src/app/[code]/page.tsx`
1. `/{code}/products` -> `src/app/[code]/products/page.tsx`
1. `/{code}/product/[slug]` -> `src/app/[code]/product/[slug]/page.tsx`
1. `/{code}/cart` -> `src/app/[code]/cart/page.tsx`
1. `/{code}/checkout` -> `src/app/[code]/checkout/page.tsx`
1. `/{code}/about` -> `src/app/[code]/about/page.tsx`
1. `/{code}/contact-us` -> `src/app/[code]/contact-us/page.tsx`
1. `/order/success/[id]` -> `src/app/order/success/[id]/page.tsx`

## Relationship Between App Router and Views

There is no `src/views` directory in this project. The App Router routes are the “views” and live under `src/app`. Shared UI elements are in `src/components`. Legacy React pages are in `src/pages-legacy` and are not part of the App Router.

## Architecture Diagram (High Level)

```text
Browser
  |
  v
Next.js App Router (src/app)
  |-- Root layout (src/app/layout.tsx)
  |-- Route segments (src/app/**/page.tsx)
  |
  +--> UI Components (src/components/**)
  |
  +--> Data and Services
       |-- Flags (src/flags.ts + flags SDK)
       |-- Cart API (src/lib/actions.ts -> BACKEND_URL)
       |-- Sanity (src/lib/sanity.ts + sanity-queries.ts)
       |-- Orders (src/lib/orders.ts)
       |-- Paystack (src/lib/paystack.ts)
       |-- WhatsApp and Twilio (src/lib/whatsapp.ts)
```

## Data-Flow Mapping

1. Feature flags
1. `/` and `/checkout` compute a flags `code` then redirect to `/{code}` or `/{code}/checkout`.
1. `src/app/[code]/layout.tsx` deserializes flag values from the `code` and toggles UI variants.
1. `src/flags.ts` defines the available flags.

1. Catalog data (Sanity)
1. Queries in `src/lib/sanity-queries.ts` fetch products and related products.
1. Used by `/{code}`, `/{code}/products`, `/{code}/product/[slug]`, and `/{code}/checkout`.

1. Cart data
1. `src/lib/actions.ts` fetches and mutates cart data via `BACKEND_URL`.
1. `src/app/[code]/add-to-cart.tsx` calls the server action and routes to `/{code}/cart`.
1. `src/components/shopping-cart/shopping-cart.tsx` loads the cart and joins with Sanity product data.
1. `middleware.ts` ensures a cart cookie exists.

1. Checkout and orders
1. `/{code}/checkout` builds a normalized cart view and mounts `CheckoutClient` inside `CartProvider`.
1. `src/services/checkout/index.ts` stores checkout state with Zustand.
1. `src/app/cart/actions.ts` creates orders, starts Paystack, and builds WhatsApp messages.
1. `/order/success/[id]` verifies Paystack and updates order state.

## Components Depend on Routes and Views

1. `src/app/[code]/layout.tsx` uses `Navigation`, `Footer`, `DevTools`, `FreeDelivery` and applies flag values.
1. `src/app/[code]/page.tsx` uses `SummerSale`, `Main`, `ProductGrid` for the home route.
1. `src/app/[code]/products/page.tsx` uses `Main` and `ProductGrid` for the catalog.
1. `src/app/[code]/product/[slug]/page.tsx` composes product-detail components and `AddToCart`.
1. `src/app/[code]/cart/page.tsx` uses `ShoppingCart` and `OrderSummarySection`.
1. `src/app/[code]/checkout/page.tsx` uses `CartProvider` and `CheckoutClient`.
1. `src/app/order/success/[id]/page.tsx` uses order services and renders confirmation UI.

## Tech Stack

1. Framework: Next.js 15 (App Router)
1. UI: React 19, TypeScript
1. Styling: Tailwind CSS 4, PostCSS, Autoprefixer
1. CMS/Data: Sanity (`sanity`, `@sanity/client`, `@sanity/image-url`)
1. Feature flags: `flags` SDK
1. State management: Zustand
1. Forms/validation: React Hook Form, Zod
1. UI libraries: Radix UI, Headless UI, Heroicons, Lucide
1. Utilities: class-variance-authority, clsx, tailwind-merge, date-fns, nanoid
1. Charts/UX: Recharts, Embla Carousel, Sonner, Vaul, CMDK, Motion
1. Payments: Paystack API (custom integration in `src/lib/paystack.ts`)
1. Notifications: Twilio WhatsApp (custom integration in `src/lib/whatsapp.ts`)
1. Ops: Vercel Toolbar
