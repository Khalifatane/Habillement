import { SummerSale } from '@/app/summer-sale';
import { Main } from '@/components/main';
import { ProductGrid } from '@/components/sections/product-grid';
import { productFlags, showSummerBannerFlag } from '@/flags';
import { flagsSecret } from '@/lib/flags-secret';
import { getFeaturedProducts, getAllProducts } from '@/lib/sanity-queries';

export default async function Page(props: {
  params: Promise<{ code: string }>;
}) {
  const params = await props.params;

  const showSummerBanner = await showSummerBannerFlag(
    params.code,
    productFlags,
    flagsSecret,
  );
  const featuredProducts = await getFeaturedProducts();
  const products =
    featuredProducts.length > 0 ? featuredProducts : await getAllProducts();

  return (
    <>
      <SummerSale show={showSummerBanner} />
      <Main>
        <ProductGrid
          title="Featured Products"
          products={products}
          basePath={`/${params.code}`}
        />
      </Main>
    </>
  );
}
