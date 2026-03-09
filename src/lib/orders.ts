import { nanoid } from 'nanoid';

export type OrderItem = {
  id: string;
  title: string;
  price: number;
  currency: string;
  quantity: number;
  color?: string;
  size?: string;
  imageUrl?: string;
  imageAlt?: string;
};

export type ShippingDetails = {
  deliveryMethod: 'pickup' | 'local';
  fullName: string;
  address: string;
  city: string;
  district?: string;
  pointRelais?: string;
  shippingCost?: number;
};

export type OrderStatus = 'pending' | 'paid' | 'cod' | 'failed';

export type Order = {
  id: string;
  createdAt: string;
  email: string;
  items: OrderItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
  currency: string;
  shipping: ShippingDetails;
  paymentMethod: 'paystack' | 'cod';
  paymentStatus: OrderStatus;
  paymentReference?: string;
};

type OrderStore = Map<string, Order>;

const globalStore = globalThis as typeof globalThis & {
  __ordersStore?: OrderStore;
};

const store: OrderStore = globalStore.__ordersStore ?? new Map();
globalStore.__ordersStore = store;

export function createOrder(input: Omit<Order, 'id' | 'createdAt'>): Order {
  const order: Order = {
    ...input,
    id: nanoid(),
    createdAt: new Date().toISOString(),
  };
  store.set(order.id, order);
  return order;
}

export function getOrder(orderId: string): Order | null {
  return store.get(orderId) ?? null;
}

export function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  paymentReference?: string,
): Order | null {
  const order = store.get(orderId);
  if (!order) return null;
  const updated: Order = {
    ...order,
    paymentStatus: status,
    paymentReference: paymentReference ?? order.paymentReference,
  };
  store.set(orderId, updated);
  return updated;
}
