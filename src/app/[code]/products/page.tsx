import { Main } from '@/components/main';
import { ProductGrid } from '@/components/sections/product-grid';
import { getAllProducts } from '@/lib/sanity-queries';

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const products = await getAllProducts();

  return (
    <Main>
      <div className="mb-10">
        <h1 className="text-2xl font-medium text-gray-900">Products</h1>
        <p className="mt-2 text-sm text-gray-500">
          Browse our latest products from Sanity.
        </p>
      </div>
      <ProductGrid products={products} basePath={`/${code}`} />
    </Main>
  );
}
