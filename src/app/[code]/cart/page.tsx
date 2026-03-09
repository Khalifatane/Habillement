import { Main } from '@/components/main';
import { OrderSummarySection } from '@/components/shopping-cart/order-summary-section';
import { ShoppingCart } from '@/components/shopping-cart/shopping-cart';
import {
  proceedToCheckoutColorFlag,
  productFlags,
  showFreeDeliveryBannerFlag,
  showSummerBannerFlag,
} from '@/flags';
import { flagsSecret } from '@/lib/flags-secret';
import { ProceedToCheckout } from './proceed-to-checkout';

export default async function CartPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const showSummerBanner = await showSummerBannerFlag(
    code,
    productFlags,
    flagsSecret,
  );
  const freeDeliveryBanner = await showFreeDeliveryBannerFlag(
    code,
    productFlags,
    flagsSecret,
  );
  const proceedToCheckoutColor = await proceedToCheckoutColorFlag(
    code,
    productFlags,
    flagsSecret,
  );

  return (
    <Main>
      <div className="pb-24 lg:pb-0">
      <div className="lg:grid lg:grid-cols-12 lg:items-start lg:gap-x-12 xl:gap-x-16">
        <ShoppingCart />
        <OrderSummarySection
          showSummerBanner={showSummerBanner}
          freeDelivery={freeDeliveryBanner}
          proceedToCheckout={
            <ProceedToCheckout
              color={proceedToCheckoutColor}
              code={code}
            />
          }
        />
      </div>
      </div>
    </Main>
  );
}
