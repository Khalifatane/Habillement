import { flag } from 'flags/next';
import { identify } from '@/lib/identify';

export const showSummerBannerFlag = flag<boolean>({
  key: 'summer-sale',
  description: 'Show the summer sale hero banner',
  options: [
    { label: 'On', value: true },
    { label: 'Off', value: false },
  ],
  defaultValue: true,
  decide: async () => true,
  identify,
});

export const showFreeDeliveryBannerFlag = flag<boolean>({
  key: 'free-delivery',
  description: 'Show the free delivery banner',
  options: [
    { label: 'On', value: true },
    { label: 'Off', value: false },
  ],
  defaultValue: true,
  decide: async () => true,
  identify,
});

export const proceedToCheckoutColorFlag = flag<string>({
  key: 'proceed-to-checkout-color',
  description: 'Proceed to checkout button color',
  options: [
    { label: 'Blue', value: 'blue' },
    { label: 'Red', value: 'red' },
    { label: 'Green', value: 'green' },
  ],
  defaultValue: 'blue',
  decide: async () => 'blue',
  identify,
});

export const delayFlag = flag<number>({
  key: 'cart-delay',
  description: 'Artificial cart latency in milliseconds',
  options: [
    { label: 'No delay', value: 0 },
    { label: '1 second', value: 1000 },
    { label: '2 seconds', value: 2000 },
    { label: '3 seconds', value: 3000 },
  ],
  defaultValue: 0,
  decide: async () => 0,
  identify,
});

export const productFlags = [
  showSummerBannerFlag,
  showFreeDeliveryBannerFlag,
  proceedToCheckoutColorFlag,
  delayFlag,
] as const;