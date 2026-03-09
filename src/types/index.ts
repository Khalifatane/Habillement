export interface CartItem {
  id: string;
  color: string;
  size: string;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
}

export interface Product {
  id: string;
  name: string;
  price: number;
  currency: string;
  description: string;
  features: string[];
  colors: { name: string; bgColor: string; selectedColor: string }[];
  sizes: { name: string; inStock: boolean }[];
  rating: number;
  reviewCount: number;
}
