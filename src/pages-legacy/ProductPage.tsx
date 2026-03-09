import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SummerSale } from '@/components/banners/summer-sale';
import { FreeDelivery } from '@/components/banners/free-delivery';
import { ImageGallery } from '@/components/image-gallery';
import { Main } from '@/components/main';
import { ColorPicker } from '@/components/product-detail-page/color-picker';
import { ProductDetails } from '@/components/product-detail-page/product-details';
import { ProductHeader } from '@/components/product-detail-page/product-header';
import { SizePicker } from '@/components/product-detail-page/size-picker';
import { AddToCartButton } from '@/components/product-detail-page/add-to-cart-button';
import { ProductDetailPageProvider, useProductDetailPageContext } from '@/components/utils/product-detail-page-context';
import { useCart } from '@/components/utils/cart-context';
import { toast } from 'sonner';

function ProductContent() {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { color, size } = useProductDetailPageContext();
  const [isLoading, setIsLoading] = useState(false);

  const handleAddToCart = async () => {
    setIsLoading(true);
    
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    addToCart({
      id: 'shirt',
      color,
      size,
      quantity: 1,
    });
    
    toast.success('Added to cart!', {
      description: `${color} Circles T-Shirt - Size ${size}`,
    });
    
    setIsLoading(false);
    navigate('/cart');
  };

  return (
    <>
      <SummerSale show={true} />
      <FreeDelivery show={true} />
      <Main>
        <div className="lg:grid lg:auto-rows-min lg:grid-cols-12 lg:gap-x-8">
          <ProductHeader />
          <ImageGallery />

          <div className="mt-8 lg:col-span-5">
            <ColorPicker />
            <SizePicker />
            <AddToCartButton isLoading={isLoading} onClick={handleAddToCart} />
            <ProductDetails />
          </div>
        </div>
      </Main>
    </>
  );
}

export function ProductPage() {
  return (
    <ProductDetailPageProvider>
      <ProductContent />
    </ProductDetailPageProvider>
  );
}
