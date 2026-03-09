import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { CartProvider } from '@/components/utils/cart-context';
import { ExamplesBanner } from '@/components/banners/examples-banner';
import { Navigation } from '@/components/navigation';
import { Footer } from '@/components/footer';
import { ProductPage } from '@/pages/ProductPage';
import { CartPage } from '@/pages/CartPage';

function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-white">
          <ExamplesBanner />
          <Navigation />
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<ProductPage />} />
              <Route path="/cart" element={<CartPage />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </BrowserRouter>
    </CartProvider>
  );
}

export default App;
