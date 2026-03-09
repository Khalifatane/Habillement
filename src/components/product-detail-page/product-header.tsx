import { ProductReviews } from './product-reviews';

export function ProductHeader({
  name = 'Circles T-Shirt',
  price = 20,
  currency = 'USD',
}: {
  name?: string;
  price?: number;
  currency?: string;
}) {
  return (
    <div className="lg:col-span-5 lg:col-start-8">
      <div className="flex justify-between">
        <h1 className="text-xl font-medium text-gray-900">{name}</h1>
        <p className="text-xl font-medium text-gray-900">
          {price.toFixed(2)} {currency}
        </p>
      </div>
      <ProductReviews />
    </div>
  );
}
