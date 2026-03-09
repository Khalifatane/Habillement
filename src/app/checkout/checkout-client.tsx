'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { toast } from 'sonner';
import { createCodOrder, startPaystackCheckout } from '@/app/cart/actions';
import { useCart } from '@/app/cart/cart-context';
import { useCheckoutStore } from '@/services/checkout';

type CheckoutClientProps = {
  basePath: string;
};

const steps = [
  { id: 'cart', label: 'Cart' },
  { id: 'customer', label: 'Customer' },
  { id: 'shipping', label: 'Shipping' },
  { id: 'payment', label: 'Payment' },
] as const;

const districts = [
  { name: 'Bango', cost: 2000 },
  { name: 'Goxu Mbaacc (Goxumbac)', cost: 2000 },
  { name: 'Ngall?le', cost: 2000 },
  { name: 'Sanar', cost: 2000 },
  { name: 'Eaux Claires ? Diaminar', cost: 1000 },
  { name: 'Pikine', cost: 1000 },
  { name: 'Guet-Ndar', cost: 500 },
  { name: 'Ndar-Toute', cost: 500 },
  { name: 'Diamagu?ne', cost: 500 },
  { name: 'L?ona', cost: 500 },
  { name: 'Balacoss', cost: 500 },
  { name: 'M?dina Course', cost: 500 },
  { name: 'Nord', cost: 500 },
  { name: 'Sud', cost: 500 },
  { name: 'Corniche', cost: 500 },
  { name: 'M?dina Darou', cost: 500 },
  { name: 'Marmiyal', cost: 500 },
  { name: 'Cit? Niakh', cost: 500 },
] as const;

const paymentOrder: Array<'cod' | 'paystack'> = ['cod', 'paystack'];

function formatMoney(amount: number, currency: string) {
  return `${amount.toFixed(2)} ${currency}`;
}

function formatPhone(value: string) {
  const digits = value.replace(/[^\d+]/g, '');
  if (digits.startsWith('+')) {
    return digits.replace(/(\+\d{1,3})(\d{2})(\d{3})(\d{2})(\d{2})/, '$1 $2 $3 $4 $5').trim();
  }
  return digits.replace(/(\d{2})(\d{3})(\d{2})(\d{2})/, '$1 $2 $3 $4').trim();
}

export function CheckoutClient({ basePath }: CheckoutClientProps) {
  const { items, subtotal, currency } = useCart();
  const {
    step,
    setStep,
    customer,
    setCustomer,
    shipping,
    setShipping,
    paymentMethod,
    setPaymentMethod,
    summaryCollapsed,
    setSummaryCollapsed,
    lastSavedAt,
    markSaved,
  } = useCheckoutStore();
  const [isCodLoading, setIsCodLoading] = useState(false);
  const [isPaystackLoading, startPaystackTransition] = useTransition();
  const [showSaved, setShowSaved] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);

  const stepIndex = useMemo(
    () => steps.findIndex((s) => s.id === step),
    [step],
  );

  const canContinueFromCart = items.length > 0;
  const safeShipping = {
    deliveryMethod: shipping?.deliveryMethod ?? 'pickup',
    fullName: shipping?.fullName ?? '',
    address: shipping?.address ?? '',
    city: shipping?.city ?? '',
    district: shipping?.district ?? '',
    pointRelais: shipping?.pointRelais ?? '',
    shippingCost: shipping?.shippingCost ?? 0,
  };

  const shippingValid =
    safeShipping.fullName.trim() &&
    safeShipping.address.trim() &&
    safeShipping.city.trim() &&
    (safeShipping.deliveryMethod === 'pickup' || safeShipping.district.trim());

  const districtCost =
    districts.find((district) => district.name === safeShipping.district)
      ?.cost ?? 0;

  const effectiveShippingCost =
    safeShipping.deliveryMethod === 'pickup' ? 0 : districtCost;

  const total = subtotal + effectiveShippingCost;

  const emailTouched = customer.email.length > 0;
  const emailValid = /^\S+@\S+\.\S+$/.test(customer.email);
  const phoneTouched = customer.phone.length > 0;

  useEffect(() => {
    setHasMounted(true);
  }, []);

  useEffect(() => {
    if (!hasMounted) return;
    const timer = setTimeout(() => {
      markSaved();
    }, 600);
    return () => clearTimeout(timer);
  }, [customer, shipping, markSaved, hasMounted]);

  useEffect(() => {
    if (!lastSavedAt) return;
    setShowSaved(true);
    const timer = setTimeout(() => setShowSaved(false), 1500);
    return () => clearTimeout(timer);
  }, [lastSavedAt]);

  const handleNext = () => {
    if (step === 'cart') {
      if (!canContinueFromCart) {
        toast.error('Your cart is empty.');
        return;
      }
      setStep('customer');
      return;
    }

    if (step === 'customer') {
      if (!emailValid) {
        toast.error('Please enter a valid email.');
        return;
      }
      setStep('shipping');
      return;
    }

    if (step === 'shipping') {
      if (!shippingValid) {
        toast.error('Please complete the shipping form.');
        return;
      }
      setStep('payment');
    }
  };

  const handleBack = () => {
    if (stepIndex <= 0) return;
    setStep(steps[stepIndex - 1].id);
  };

  const handleCod = async () => {
    if (!emailValid || !shippingValid) {
      toast.error('Please complete your details before continuing.');
      return;
    }
    setIsCodLoading(true);
    try {
      const result = await createCodOrder({
        email: customer.email,
        shipping: {
          deliveryMethod: safeShipping.deliveryMethod,
          fullName: safeShipping.fullName,
          address: safeShipping.address,
          city: safeShipping.city,
          district: safeShipping.district,
          pointRelais: safeShipping.pointRelais,
          shippingCost: effectiveShippingCost,
        },
      });

      const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
      if (!whatsappNumber) {
        throw new Error('Missing NEXT_PUBLIC_WHATSAPP_NUMBER');
      }

      const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
        result.whatsappMessage,
      )}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (error) {
      toast.error('Unable to start WhatsApp order', {
        description:
          error instanceof Error ? error.message : 'Please try again.',
      });
    } finally {
      setIsCodLoading(false);
    }
  };

  const handlePaystack = () => {
    if (!emailValid || !shippingValid) {
      toast.error('Please complete your details before continuing.');
      return;
    }
    startPaystackTransition(async () => {
      try {
        await startPaystackCheckout({
          email: customer.email,
          shipping: {
            deliveryMethod: safeShipping.deliveryMethod,
            fullName: safeShipping.fullName,
            address: safeShipping.address,
            city: safeShipping.city,
            district: safeShipping.district,
            pointRelais: safeShipping.pointRelais,
            shippingCost: effectiveShippingCost,
          },
        });
      } catch (error) {
        toast.error('Unable to start Paystack checkout', {
          description:
            error instanceof Error ? error.message : 'Please try again.',
        });
      }
    });
  };

  const discount = 0;
  const shippingLabel =
    safeShipping.deliveryMethod === 'local' && !safeShipping.district.trim()
      ? 'Select district'
      : effectiveShippingCost === 0
        ? 'FREE'
        : formatMoney(effectiveShippingCost, currency);
  const summaryContent = (
    <div className="mt-6 space-y-4 text-sm text-gray-600">
      <div className="flex items-center justify-between">
        <span className="text-gray-500">Subtotal</span>
        <span className="font-medium text-gray-900 tabular-nums transition-all duration-300">
          {formatMoney(subtotal, currency)}
        </span>
      </div>
      {discount > 0 ? (
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">Discount</span>
          <span className="text-sm font-semibold text-green-600 tabular-nums transition-all duration-300">
            -{formatMoney(discount, currency)}
          </span>
        </div>
      ) : null}
      <div className="flex items-center justify-between">
        <span className="text-gray-500">Shipping</span>
        <span
          className={`font-medium tabular-nums transition-all duration-300 ${
            shippingLabel === 'FREE' ? 'text-green-600' : 'text-gray-900'
          }`}
        >
          {shippingLabel}
        </span>
      </div>
      <div className="border-t border-gray-200 pt-4">
        <div className="flex items-center justify-between text-base font-semibold text-gray-900">
          <span>Total</span>
          <span className="tabular-nums transition-all duration-300">
            {formatMoney(total, currency)}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-10 sm:px-6 sm:pb-12 lg:px-8">
      <div className="flex h-16 items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-gray-900">Checkout</h1>
          <p className="mt-1 text-sm text-gray-500">
            Complete your order in four simple steps.
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <Link
            href={`${basePath}/cart`}
            className="text-sm font-semibold text-blue-600 hover:text-blue-500"
          >
            Back to cart
          </Link>
          <span className="min-h-[16px] text-xs text-gray-400">
            {showSaved ? 'Saved' : ''}
          </span>
        </div>
      </div>

      <div className="mt-4 h-12">
        <div className="sm:hidden -mx-4 px-4">
          <div className="flex snap-x snap-mandatory gap-2 overflow-x-auto scroll-smooth pb-2">
            {steps.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setStep(item.id)}
                className={`snap-start shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  step === item.id
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : index <= stepIndex
                      ? 'border-blue-100 bg-blue-50 text-blue-700'
                      : 'border-gray-200 bg-white text-gray-500'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div className="hidden h-12 items-center text-sm font-medium text-gray-500 sm:flex">
          {steps.map((item, index) => (
            <div key={item.id} className="flex items-center">
              <button
                type="button"
                onClick={() => setStep(item.id)}
                className={`transition ${
                  step === item.id
                    ? 'font-semibold text-gray-900'
                    : index < stepIndex
                      ? 'text-gray-700'
                      : 'text-gray-400'
                }`}
              >
                {item.label}
              </button>
              {index < steps.length - 1 ? (
                <span className="mx-3 text-gray-300">·</span>
              ) : null}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-8">
          {step === 'cart' ? (
            <div className="rounded-2xl border border-gray-200 p-6 sm:p-8">
              <h2 className="text-lg font-semibold text-gray-900">
                Cart items
              </h2>
              <div className="mt-6 space-y-4">
                {items.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center text-gray-500">
                    Your cart is empty.
                  </div>
                ) : (
                  items.map((item) => (
                    <div
                      key={`${item.id}-${item.color}-${item.size}`}
                      className="flex gap-4 rounded-2xl border border-gray-100 p-4 sm:p-5"
                    >
                      <div className="size-20 overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
                        {item.imageUrl ? (
                          <Image
                            src={item.imageUrl}
                            alt={item.imageAlt || item.title}
                            width={80}
                            height={80}
                            className="h-full w-full object-cover object-center"
                          />
                        ) : (
                          <div className="h-full w-full bg-gray-200" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-sm font-semibold text-gray-900">
                              {item.title}
                            </p>
                            <p className="text-xs text-gray-500">
                              {item.color || 'Color'} — {item.size || 'Size'}
                            </p>
                            <div className="mt-3 inline-flex h-12 items-center gap-3 rounded-full border border-gray-200 px-4 text-xs text-gray-600">
                              <span className="text-gray-400">-</span>
                              <span className="min-w-4 text-center text-sm font-semibold text-gray-900">
                                {item.quantity}
                              </span>
                              <span className="text-gray-400">+</span>
                            </div>
                          </div>
                          <p className="min-w-[90px] text-right text-sm font-semibold text-gray-900">
                            {formatMoney(item.price * item.quantity, item.currency)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : null}

          {step === 'customer' ? (
            <div className="rounded-2xl border border-gray-200 p-6 sm:p-8">
              <h2 className="text-lg font-semibold text-gray-900">
                Customer details
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Almost there — we just need your details to ship your order.
              </p>
              <div className="mt-6 space-y-5">
                <div>
                  <label className="text-sm font-semibold text-gray-700">
                    Email address
                  </label>
                  <input
                    type="email"
                    value={customer.email}
                    onChange={(event) =>
                      setCustomer({ email: event.target.value })
                    }
                    className="mt-2 h-12 w-full rounded-xl border border-gray-200 px-4 text-base text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                  <p className="min-h-[18px] text-xs text-rose-500">
                    {emailTouched && !emailValid
                      ? 'Please enter a valid email address.'
                      : ''}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700">
                    Phone number
                  </label>
                  <input
                    type="tel"
                    value={customer.phone}
                    onChange={(event) =>
                      setCustomer({ phone: formatPhone(event.target.value) })
                    }
                    className="mt-2 h-12 w-full rounded-xl border border-gray-200 px-4 text-base text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    placeholder="+221 77 000 00 00"
                    autoComplete="tel"
                  />
                  <p className="min-h-[18px] text-xs text-gray-400">
                    {phoneTouched ? 'Saved' : ''}
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          {step === 'shipping' ? (
            <div className="rounded-2xl border border-gray-200 p-6 sm:p-8">
              <h2 className="text-lg font-semibold text-gray-900">
                Shipping
              </h2>
              <div className="mt-6 space-y-4">
                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-gray-200 p-4 sm:p-5">
                  <input
                    type="radio"
                    name="delivery"
                    checked={safeShipping.deliveryMethod === 'pickup'}
                    onChange={() =>
                      setShipping({ deliveryMethod: 'pickup', shippingCost: 0 })
                    }
                    className="mt-1"
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      Retrait en boutique
                    </p>
                    <p className="text-xs text-gray-500">
                      Récupérez votre commande directement dans notre boutique.
                    </p>
                  </div>
                </label>
                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-gray-200 p-4 sm:p-5">
                  <input
                    type="radio"
                    name="delivery"
                    checked={safeShipping.deliveryMethod === 'local'}
                    onChange={() =>
                      setShipping({
                        deliveryMethod: 'local',
                        shippingCost: districtCost,
                      })
                    }
                    className="mt-1"
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      Livraison locale
                    </p>
                    <p className="text-xs text-gray-500">
                      Pour une livraison à domicile, veuillez partager votre
                      adresse via Google Maps. Notre équipe vous contactera
                      rapidement pour organiser la livraison.
                    </p>
                    <p className="mt-2 text-xs text-gray-500">
                      Les tarifs varient selon les quartiers de Saint-Louis
                      (Île, Sor, Pikine, Gandon, etc.), sauf si vous choisissez
                      un point relais.
                    </p>
                  </div>
                </label>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="text-sm font-semibold text-gray-700">
                    Full Name
                  </label>
                  <input
                    value={safeShipping.fullName}
                    onChange={(event) =>
                      setShipping({ fullName: event.target.value })
                    }
                    className="mt-2 h-12 w-full rounded-xl border border-gray-200 px-4 text-base text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    placeholder="Your name"
                    autoComplete="name"
                    required
                  />
                  <p className="min-h-[18px] text-xs text-rose-500">
                    {!safeShipping.fullName.trim() && step === 'shipping'
                      ? 'Full name is required.'
                      : ''}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <label className="text-sm font-semibold text-gray-700">
                    Address
                  </label>
                  <input
                    value={safeShipping.address}
                    onChange={(event) =>
                      setShipping({ address: event.target.value })
                    }
                    className="mt-2 h-12 w-full rounded-xl border border-gray-200 px-4 text-base text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    placeholder="Street, Google Maps link, etc."
                    autoComplete="street-address"
                    required
                  />
                  <p className="min-h-[18px] text-xs text-rose-500">
                    {!safeShipping.address.trim() && step === 'shipping'
                      ? 'Address is required.'
                      : ''}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700">
                    City
                  </label>
                  <input
                    value={safeShipping.city}
                    onChange={(event) =>
                      setShipping({ city: event.target.value })
                    }
                    className="mt-2 h-12 w-full rounded-xl border border-gray-200 px-4 text-base text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    placeholder="Saint-Louis"
                    autoComplete="address-level2"
                    required
                  />
                  <p className="min-h-[18px] text-xs text-rose-500">
                    {!safeShipping.city.trim() && step === 'shipping'
                      ? 'City is required.'
                      : ''}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700">
                    District
                  </label>
                  <select
                    value={safeShipping.district}
                    onChange={(event) => {
                      const selected = event.target.value;
                      const cost =
                        districts.find((district) => district.name === selected)
                          ?.cost ?? 0;
                      setShipping({
                        district: selected,
                        shippingCost: safeShipping.deliveryMethod === 'pickup' ? 0 : cost,
                      });
                    }}
                    disabled={safeShipping.deliveryMethod === 'pickup'}
                    className="mt-2 h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-base text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
                  >
                    <option value="">Select district</option>
                    {districts.map((district) => (
                      <option key={district.name} value={district.name}>
                        {district.name} — {district.cost} fr
                      </option>
                    ))}
                  </select>
                  <p className="min-h-[18px] text-xs text-rose-500">
                    {safeShipping.deliveryMethod === 'local' &&
                    !safeShipping.district.trim()
                      ? 'Please select a district.'
                      : ''}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700">
                    Point relais (optional)
                  </label>
                  <input
                    value={safeShipping.pointRelais}
                    onChange={(event) =>
                      setShipping({ pointRelais: event.target.value })
                    }
                    className="mt-2 h-12 w-full rounded-xl border border-gray-200 px-4 text-base text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    placeholder="Point relais"
                  />
                  <p className="min-h-[18px] text-xs text-gray-400">&nbsp;</p>
                </div>
              </div>
            </div>
          ) : null}

          {step === 'payment' ? (
            <div className="rounded-2xl border border-gray-200 p-6 sm:p-8">
              <h2 className="text-lg font-semibold text-gray-900">Payment</h2>
              <p className="mt-2 text-sm text-gray-500">
                Choose how you would like to pay.
              </p>
              <div className="mt-6 grid gap-4">
                {paymentOrder.map((method) => {
                  const isSelected = paymentMethod === method;
                  return (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`text-left rounded-2xl border-2 p-5 transition sm:p-6 ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-gray-200 bg-white'
                      }`}
                    >
                      <div className="flex flex-col gap-2">
                        <p className="text-sm font-semibold text-gray-900">
                          {method === 'cod'
                            ? 'Payer apres livraison (COD)'
                            : 'Paystack'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {method === 'cod'
                            ? 'Pay after delivery. We will confirm on WhatsApp.'
                            : 'Secure online payment via Paystack.'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>

        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="sm:hidden">
            <button
              type="button"
              onClick={() => setSummaryCollapsed(!summaryCollapsed)}
              className="flex w-full items-center justify-between rounded-2xl border border-gray-200 bg-white px-5 py-4 text-sm font-semibold text-gray-900"
            >
              <span>Order summary</span>
              <span className="text-xs text-gray-500">
                {summaryCollapsed ? 'Show' : 'Hide'}
              </span>
            </button>
            {!summaryCollapsed ? (
              <div className="mt-3 rounded-2xl border border-gray-200 bg-white p-5">
                {summaryContent}
              </div>
            ) : null}
          </div>

          <div className="hidden sm:block rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-gray-900">
              Order summary
            </h2>
            {summaryContent}
          </div>

          <div className="mt-6 hidden items-center justify-between gap-3 sm:flex">
            <button
              type="button"
              onClick={handleBack}
              disabled={stepIndex === 0}
              className="rounded-full border border-gray-200 px-5 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
            >
              Back
            </button>
            {step !== 'payment' ? (
              <button
                type="button"
                onClick={handleNext}
                className="rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Continue
              </button>
            ) : (
              <button
                type="button"
                onClick={paymentMethod === 'cod' ? handleCod : handlePaystack}
                disabled={!paymentMethod || isCodLoading || isPaystackLoading}
                className="rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
              >
                {paymentMethod === 'cod'
                  ? 'Open WhatsApp'
                  : paymentMethod === 'paystack'
                    ? 'Pay with Paystack'
                    : 'Select payment method'}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-200 bg-white px-4 pb-[calc(env(safe-area-inset-bottom)+16px)] pt-3 sm:hidden">
        <div className="flex items-center justify-between text-sm font-semibold text-gray-900">
          <span>Total</span>
          <span className="tabular-nums">{formatMoney(total, currency)}</span>
        </div>
        <button
          type="button"
          onClick={
            step !== 'payment'
              ? handleNext
              : paymentMethod === 'cod'
                ? handleCod
                : paymentMethod === 'paystack'
                  ? handlePaystack
                  : undefined
          }
          disabled={
            (step === 'cart' && !canContinueFromCart) ||
            (step === 'customer' && !emailValid) ||
            (step === 'shipping' && !shippingValid) ||
            (step === 'payment' && !paymentMethod) ||
            isCodLoading ||
            isPaystackLoading
          }
          className="mt-3 w-full rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          {step === 'payment'
            ? paymentMethod === 'cod'
              ? 'Open WhatsApp'
              : paymentMethod === 'paystack'
                ? 'Pay with Paystack'
                : 'Select payment method'
            : 'Continue'}
        </button>
      </div>
    </div>
  );
}
