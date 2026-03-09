'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type CheckoutStep = 'cart' | 'customer' | 'shipping' | 'payment';

export type CustomerState = {
  email: string;
  phone: string;
};

export type ShippingState = {
  deliveryMethod: 'pickup' | 'local';
  fullName: string;
  address: string;
  city: string;
  district: string;
  pointRelais: string;
  shippingCost: number;
};

export type PaymentMethod = 'cod' | 'paystack';

type CheckoutState = {
  step: CheckoutStep;
  customer: CustomerState;
  shipping: ShippingState;
  paymentMethod: PaymentMethod | null;
  summaryCollapsed: boolean;
  lastSavedAt: number | null;
  setStep: (step: CheckoutStep) => void;
  setCustomer: (customer: Partial<CustomerState>) => void;
  setShipping: (shipping: Partial<ShippingState>) => void;
  setPaymentMethod: (method: PaymentMethod | null) => void;
  setSummaryCollapsed: (collapsed: boolean) => void;
  markSaved: () => void;
  reset: () => void;
};

const initialState = {
  step: 'cart' as CheckoutStep,
  customer: { email: '', phone: '' },
  shipping: {
    deliveryMethod: 'pickup',
    fullName: '',
    address: '',
    city: '',
    district: '',
    pointRelais: '',
    shippingCost: 0,
  },
  paymentMethod: null,
  summaryCollapsed: true,
  lastSavedAt: null,
};

export const useCheckoutStore = create<CheckoutState>()(
  persist(
    (set) => ({
      ...initialState,
      setStep: (step) => set({ step }),
      setCustomer: (customer) =>
        set((state) => ({ customer: { ...state.customer, ...customer } })),
      setShipping: (shipping) =>
        set((state) => ({ shipping: { ...state.shipping, ...shipping } })),
      setPaymentMethod: (method) => set({ paymentMethod: method }),
      setSummaryCollapsed: (collapsed) => set({ summaryCollapsed: collapsed }),
      markSaved: () => set({ lastSavedAt: Date.now() }),
      reset: () => set(initialState),
    }),
    {
      name: 'checkout-storage',
    },
  ),
);
