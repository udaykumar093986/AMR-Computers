import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './App.css';
import { CartProvider } from './context/CartContext';
import { ProductProvider } from './context/ProductContext';
import { AdminModal } from './components/AdminModal';
import { ToastNotification } from './components/ToastNotification';

// Standalone, installable admin app served from /admin/.
// The service worker lives in public/admin/sw.js so its scope is only /admin/.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch((error) => {
      console.warn('[AMR Admin] Service worker registration failed:', error);
    });
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ProductProvider>
      <CartProvider>
        <ToastNotification />
        <AdminModal standalone />
      </CartProvider>
    </ProductProvider>
  </StrictMode>,
);
