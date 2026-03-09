import { notFound } from 'next/navigation';
import { AddToCart } from '@/app/[code]/add-to-cart';
import { Main } from '@/components/main';
import { ColorPicker } from '@/components/product-detail-page/color-picker';
import { ProductDetails } from '@/components/product-detail-page/product-details';
import { ProductHeader } from '@/components/product-detail-page/product-header';
import { ProductImageGallery } from '@/components/product-detail-page/product-image-gallery';
import { SizePicker } from '@/components/product-detail-page/size-picker';
import { RelatedProductsCarousel } from '@/components/sections/related-products-carousel';
import { ProductDetailPageProvider } from '@/components/utils/product-detail-page-context';
import { getProductBySlug, getRelatedProducts } from '@/lib/sanity-queries';

export const revalidate = 60;

export default async function ProductPage({
  params,
}: {
  params: Promise<{ code: string; slug: string }>;
}) {
  const { slug, code } = await params;
  const [product, relatedProducts] = await Promise.all([
    getProductBySlug(slug),
    getRelatedProducts(slug),
  ]);

  if (!product) {
    notFound();
  }

  const colors = product.colors && product.colors.length > 0
    ? product.colors
    : ['Black', 'White', 'Blue'];
  const sizes = product.sizes && product.sizes.length > 0
    ? product.sizes
    : ['XXS', 'XS', 'S', 'M', 'L', 'XL'];

  return (
    <ProductDetailPageProvider
      initialColor={colors[0]}
      initialSize={sizes[0]}
    >
      <Main>
        <div className="lg:grid lg:auto-rows-min lg:grid-cols-12 lg:gap-x-8">
          <ProductHeader
            name={product.title}
            price={product.price ?? 20}
            currency={product.currency || 'USD'}
          />
          <ProductImageGallery
            images={product.images || []}
            title={product.title}
          />

          <div className="mt-8 lg:col-span-5">
            <ColorPicker colors={colors} />
            <SizePicker sizes={sizes} />
            <AddToCart code={code} productId={product.slug} />
            <ProductDetails
              description={product.description}
              features={product.features}
            />
          </div>
        </div>
        <RelatedProductsCarousel
          products={relatedProducts}
          basePath={`/${code}`}
        />
      </Main>
    </ProductDetailPageProvider>
  );
}
