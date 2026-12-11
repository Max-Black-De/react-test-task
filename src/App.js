import React, { useEffect, useState } from 'react';
import { getProducts, getSizes } from './services/api';
import Header from './components/Header';
import CatalogPage from './pages/CatalogPage';
import ProductPage from './pages/ProductPage';
import CartPage from './pages/CartPage';
import { getAppHref, getAppPathname } from './utils/routes';
import {
  addCartItem,
  PROMO_CODE,
  readCart,
  updateCartQuantity,
  updateVariantSearch,
} from './utils/catalog';

const CART_STORAGE_KEY = 'az-academy-cart';
const PROMO_STORAGE_KEY = 'az-academy-promo';

function getRoute() {
  const pathname = getAppPathname();
  if (pathname === '/' || pathname === '/products') return { page: 'catalog' };
  if (pathname === '/cart') return { page: 'cart' };

  const productMatch = pathname.match(/^\/products\/([^/]+)\/?$/);
  if (productMatch) return { page: 'product', productId: productMatch[1], search: window.location.search };
  return { page: 'notFound' };
}

function readPromoCode() {
  try {
    return window.localStorage.getItem(PROMO_STORAGE_KEY) === PROMO_CODE ? PROMO_CODE : '';
  } catch {
    return '';
  }
}

export default function App() {
  const [route, setRoute] = useState(getRoute);
  const [products, setProducts] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [cart, setCart] = useState(() => readCart(CART_STORAGE_KEY));
  const [promoCode, setPromoCode] = useState(readPromoCode);

  useEffect(() => {
    let active = true;
    Promise.all([getProducts(), getSizes()])
      .then(([loadedProducts, loadedSizes]) => {
        if (!active) return;
        setProducts(loadedProducts);
        setSizes(loadedSizes);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setLoadError(true);
        setLoading(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const handlePopState = () => setRoute(getRoute());
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Storage can be disabled by the browser; the in-memory cart still works.
    }
  }, [cart]);

  useEffect(() => {
    try {
      if (promoCode) window.localStorage.setItem(PROMO_STORAGE_KEY, promoCode);
      else window.localStorage.removeItem(PROMO_STORAGE_KEY);
    } catch {
      // Storage can be disabled by the browser; the current discount still works.
    }
  }, [promoCode]);

  function navigate(path) {
    window.history.pushState({}, '', getAppHref(path));
    setRoute(getRoute());
    window.scrollTo(0, 0);
  }

  function updateVariant(colorId, sizeId) {
    const search = updateVariantSearch(window.location.search, colorId, sizeId);
    window.history.pushState({}, '', `${window.location.pathname}${search}`);
    setRoute(getRoute());
  }

  function addToCart(product, color, size) {
    const item = {
      key: `${product.id}:${color.id}:${size.id}`,
      name: product.name,
      color: color.name,
      size: size.name,
      image: color.images[0] || '',
      price: Number(color.price),
    };
    setCart((currentCart) => addCartItem(currentCart, item));
  }

  function changeQuantity(key, difference) {
    setCart((currentCart) => updateCartQuantity(currentCart, key, difference));
  }

  function removeItem(key) {
    setCart((currentCart) => currentCart.filter((item) => item.key !== key));
  }

  const product = route.page === 'product'
    ? products.find((item) => String(item.id) === route.productId)
    : null;

  return (
    <div className="app">
      <Header navigate={navigate} cart={cart} promoCode={promoCode} />
      {loading ? (
        <main className="page-shell"><div className="loading-state" role="status"><span className="loader" />Загружаем каталог…</div></main>
      ) : loadError ? (
        <main className="page-shell"><div className="empty-state"><h1>Не удалось загрузить каталог</h1><p>Проверьте соединение и попробуйте ещё раз.</p><button className="primary-button" type="button" onClick={() => window.location.reload()}>Повторить</button></div></main>
      ) : route.page === 'catalog' ? (
        <CatalogPage products={products} navigate={navigate} />
      ) : route.page === 'product' && !product ? (
        <main className="page-shell"><div className="empty-state"><span className="empty-state-icon" aria-hidden="true">?</span><h1>Товар не найден</h1><p>Возможно, товар был удалён или ссылка устарела.</p><button className="primary-button" type="button" onClick={() => navigate('/')}>Вернуться в каталог</button></div></main>
      ) : route.page === 'product' ? (
        <ProductPage key={product.id} product={product} sizes={sizes} onAdd={addToCart} navigate={navigate} search={route.search} updateVariant={updateVariant} />
      ) : route.page === 'cart' ? (
        <CartPage cart={cart} onQuantityChange={changeQuantity} onRemove={removeItem} navigate={navigate} promoCode={promoCode} onPromoCodeChange={setPromoCode} />
      ) : (
        <main className="page-shell"><div className="empty-state"><h1>Страница не найдена</h1><button className="primary-button" type="button" onClick={() => navigate('/')}>На главную</button></div></main>
      )}
      <footer className="site-footer"><div className="footer-inner"><span>A—Z</span><span>Базовые вещи на каждый день</span></div></footer>
    </div>
  );
}
