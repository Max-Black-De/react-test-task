import React, { useEffect, useState } from 'react';
import { getProducts, getSizes } from './services/api';
import {
  addCartItem,
  getCartSummary,
  getPromoDiscount,
  getMinimumPrice,
  getVariantSelection,
  hasAvailableStock,
  readCart,
  updateVariantSearch,
  updateCartQuantity,
} from './utils/catalog';

const CART_STORAGE_KEY = 'az-academy-cart';
const PROMO_STORAGE_KEY = 'az-academy-promo';
const PROMO_CODE = 'SALE10';
const COLOR_SWATCHES = {
  'черный': '#252525',
  'белый': '#fff',
  'серый': '#a1a4a1',
  'желтый': '#e5b72f',
  'синий': '#334665',
  'бежевый': '#c9b69a',
  'хаки': '#77795b',
  'графит': '#565b60',
};

function getRoute() {
  const { pathname } = window.location;
  if (pathname === '/' || pathname === '/products') return { page: 'catalog', search: window.location.search };
  if (pathname === '/cart') return { page: 'cart' };

  const productMatch = pathname.match(/^\/products\/([^/]+)\/?$/);
  if (productMatch) return { page: 'product', productId: productMatch[1], search: window.location.search };
  return { page: 'notFound' };
}

function formatPrice(price) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);
}

function readPromoCode() {
  try {
    return window.localStorage.getItem(PROMO_STORAGE_KEY) === PROMO_CODE ? PROMO_CODE : '';
  } catch {
    return '';
  }
}

function AppLink({ to, navigate, className, children, ...props }) {
  return (
    <a
      href={to}
      className={className}
      onClick={(event) => {
        if (
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) return;
        event.preventDefault();
        navigate(to);
      }}
      {...props}
    >
      {children}
    </a>
  );
}

function Header({ navigate, cart, promoCode }) {
  const summary = getCartSummary(cart);
  const total = summary.total - getPromoDiscount(summary.total, promoCode);

  return (
    <header className="site-header">
      <div className="header-inner">
        <AppLink to="/" navigate={navigate} className="brand" aria-label="A—Z, каталог">
          <span className="brand-mark">A—Z</span>
          <span className="brand-caption">одежда на каждый день</span>
        </AppLink>
        <nav className="header-nav" aria-label="Основная навигация">
          <AppLink to="/" navigate={navigate} className="catalog-link">Каталог</AppLink>
          <AppLink to="/cart" navigate={navigate} className="cart-link">
            <span className="cart-icon" aria-hidden="true">▱</span>
            <span>Корзина</span>
            <span className="cart-badge">{summary.quantity}</span>
            <span className="cart-total">{formatPrice(total)}</span>
          </AppLink>
        </nav>
      </div>
    </header>
  );
}

function CatalogPage({ products, navigate }) {
  const [query, setQuery] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState('');

  const visibleProducts = products
    .filter((product) => product.name.toLowerCase().includes(query.trim().toLowerCase()))
    .filter((product) => !inStockOnly || hasAvailableStock(product))
    .sort((a, b) => {
      if (!sort) return 0;
      const difference = getMinimumPrice(a) - getMinimumPrice(b);
      return sort === 'asc' ? difference : -difference;
    });

  return (
    <main className="page-shell">
      <div className="page-heading">
        <div>
          <p className="eyebrow">A—Z / НОВАЯ КОЛЛЕКЦИЯ</p>
          <h1>Каталог</h1>
        </div>
        <p className="result-count">{visibleProducts.length} товаров</p>
      </div>

      <section className="catalog-toolbar" aria-label="Поиск и фильтры">
        <label className="search-field">
          <span className="sr-only">Поиск по названию</span>
          <span className="search-icon" aria-hidden="true">⌕</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Найти товар"
          />
        </label>
        <label className="stock-filter">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(event) => setInStockOnly(event.target.checked)}
          />
          <span>В наличии</span>
        </label>
        <label className="sort-field">
          <span className="sr-only">Сортировка по цене</span>
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="">Сортировка</option>
            <option value="asc">Сначала дешевле</option>
            <option value="desc">Сначала дороже</option>
          </select>
        </label>
      </section>

      {visibleProducts.length ? (
        <section className="product-grid" aria-label="Товары">
          {visibleProducts.map((product) => {
            const previewColor = product.colors.find((color) => color.sizes.length) || product.colors[0];
            const image = previewColor && previewColor.images[0];
            return (
              <AppLink
                key={product.id}
                to={`/products/${product.id}`}
                navigate={navigate}
                className="product-card"
                aria-label={`${product.name}, ${formatPrice(getMinimumPrice(product))}`}
              >
                <span className="product-image-wrap">
                  {image ? <img src={image} alt={product.name} className="product-image" /> : <span className="image-placeholder">A—Z</span>}
                  {!hasAvailableStock(product) && <span className="sold-out-tag">Нет размеров</span>}
                </span>
                <span className="product-card-info">
                  <span className="product-brand">{product.brand}</span>
                  <span className="product-name">{product.name}</span>
                  <span className="product-price">от {formatPrice(getMinimumPrice(product))}</span>
                </span>
              </AppLink>
            );
          })}
        </section>
      ) : (
        <div className="empty-state">
          <span className="empty-state-icon" aria-hidden="true">⌕</span>
          <h2>Ничего не найдено</h2>
          <p>Измените запрос или отключите фильтр наличия.</p>
        </div>
      )}
    </main>
  );
}

function ProductPage({ product, sizes, onAdd, navigate, search, updateVariant }) {
  const [imageIndex, setImageIndex] = useState(0);
  const [added, setAdded] = useState(false);
  const { color: selectedColor, size: selectedSize } = getVariantSelection(product, sizes, search);
  const selectedColorId = selectedColor?.id;
  const selectedSizeId = selectedSize?.id;
  const images = selectedColor?.images || [];

  useEffect(() => {
    setImageIndex(0);
    setAdded(false);
  }, [selectedColorId, selectedSizeId]);

  function chooseColor(colorId) {
    updateVariant(colorId, null);
    setAdded(false);
  }

  function changeImage(direction) {
    if (images.length < 2) return;
    setImageIndex((current) => (current + direction + images.length) % images.length);
  }

  return (
    <main className="page-shell">
      <button className="back-link" type="button" onClick={() => navigate('/')}>
        <span aria-hidden="true">←</span> Назад в каталог
      </button>
      <div className="detail-layout">
        <section className="gallery" aria-label="Изображения товара">
          <div className="gallery-main">
            {images.length ? (
              <img src={images[imageIndex] || images[0]} alt={`${product.name}, ${selectedColor.name}`} />
            ) : (
              <div className="image-placeholder">A—Z</div>
            )}
            {images.length > 1 && (
              <>
                <button className="gallery-arrow gallery-previous" type="button" onClick={() => changeImage(-1)} aria-label="Предыдущее фото">←</button>
                <button className="gallery-arrow gallery-next" type="button" onClick={() => changeImage(1)} aria-label="Следующее фото">→</button>
              </>
            )}
          </div>
          {images.length > 1 && (
            <div className="gallery-dots" aria-label="Выбрать фото">
              {images.map((image, index) => (
                <button
                  key={image}
                  type="button"
                  className={`gallery-dot${imageIndex === index ? ' is-active' : ''}`}
                  onClick={() => setImageIndex(index)}
                  aria-label={`Фото ${index + 1}`}
                  aria-pressed={imageIndex === index}
                />
              ))}
            </div>
          )}
        </section>

        <section className="product-details">
          <p className="eyebrow">{product.brand}</p>
          <h1>{product.name}</h1>
          <p className="detail-price">{formatPrice(Number(selectedColor?.price || 0))}</p>
          {selectedColor?.description && <p className="product-description">{selectedColor.description}</p>}

          <fieldset className="option-group">
            <legend>Цвет <span>{selectedColor?.name}</span></legend>
            <div className="color-options">
              {product.colors.map((color) => (
                <button
                  key={color.id}
                  type="button"
                  className={`color-option${selectedColorId === color.id ? ' is-selected' : ''}`}
                  onClick={() => chooseColor(color.id)}
                  aria-pressed={selectedColorId === color.id}
                >
                  <span className="color-swatch" style={{ backgroundColor: COLOR_SWATCHES[color.name] || '#aaa' }} aria-hidden="true" />
                  {color.name}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="option-group size-group">
            <legend>Размер <span>{selectedSize ? selectedSize.name : 'Выберите размер'}</span></legend>
            <div className="size-options">
              {sizes.map((size) => {
                const available = selectedColor?.sizes.some((id) => String(id) === String(size.id));
                return (
                  <button
                    key={size.id}
                    type="button"
                    disabled={!available}
                    className={`size-option${selectedSizeId === size.id ? ' is-selected' : ''}`}
                    onClick={() => { updateVariant(selectedColor.id, size.id); setAdded(false); }}
                    aria-pressed={selectedSizeId === size.id}
                    title={available ? `${size.name}, ${size.number}` : 'Нет в наличии'}
                  >
                    {size.name}
                  </button>
                );
              })}
            </div>
            <p className="field-hint">Размеры с серой отметкой недоступны для выбранного цвета.</p>
          </fieldset>

          <button
            type="button"
            className="primary-button add-button"
            disabled={!selectedColor || !selectedSize}
            onClick={() => { onAdd(product, selectedColor, selectedSize); setAdded(true); }}
          >
            {added ? 'Добавлено в корзину' : 'Добавить в корзину'}
          </button>
        </section>
      </div>
    </main>
  );
}

function CartPage({ cart, onQuantityChange, onRemove, navigate, promoCode, onPromoCodeChange }) {
  const summary = getCartSummary(cart);
  const discount = getPromoDiscount(summary.total, promoCode);
  const total = summary.total - discount;
  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoMessage, setPromoMessage] = useState('');
  const [promoError, setPromoError] = useState(false);

  function applyPromo(event) {
    event.preventDefault();
    if (promoInput.trim().toUpperCase() === PROMO_CODE) {
      onPromoCodeChange(PROMO_CODE);
      setPromoInput(PROMO_CODE);
      setPromoMessage('Скидка 10% применена.');
      setPromoError(false);
      return;
    }
    setPromoMessage('Промокод не найден.');
    setPromoError(true);
  }

  function clearPromo() {
    onPromoCodeChange('');
    setPromoInput('');
    setPromoMessage('Промокод удалён.');
    setPromoError(false);
  }

  return (
    <main className="page-shell">
      <div className="page-heading cart-heading">
        <div>
          <p className="eyebrow">A—Z / ВАШ ВЫБОР</p>
          <h1>Корзина</h1>
        </div>
        <p className="result-count">{summary.quantity} {summary.quantity === 1 ? 'товар' : 'товаров'}</p>
      </div>

      {cart.length ? (
        <div className="cart-layout">
          <section className="cart-items" aria-label="Товары в корзине">
            {cart.map((item) => (
              <article className="cart-item" key={item.key}>
                <div className="cart-item-image">
                  {item.image ? <img src={item.image} alt={item.name} /> : <span className="image-placeholder">A—Z</span>}
                </div>
                <div className="cart-item-info">
                  <p className="product-brand">{item.color}</p>
                  <h2>{item.name}</h2>
                  <p className="cart-item-meta">Размер: {item.size}</p>
                  <button className="remove-button" type="button" onClick={() => onRemove(item.key)}>Удалить</button>
                </div>
                <div className="cart-item-controls">
                  <div className="quantity-control" aria-label={`Количество: ${item.quantity}`}>
                    <button type="button" onClick={() => onQuantityChange(item.key, -1)} disabled={item.quantity <= 1} aria-label="Уменьшить количество">−</button>
                    <span>{item.quantity}</span>
                    <button type="button" onClick={() => onQuantityChange(item.key, 1)} aria-label="Увеличить количество">+</button>
                  </div>
                  <span className="cart-unit-price">{formatPrice(item.price)} / шт.</span>
                  <strong>{formatPrice(item.price * item.quantity)}</strong>
                </div>
              </article>
            ))}
          </section>

          <aside className="cart-summary">
            <h2>Ваш заказ</h2>
            <div className="summary-row"><span>Товары ({summary.quantity})</span><span>{formatPrice(summary.total)}</span></div>
            <form className="promo-form" onSubmit={applyPromo}>
              <label htmlFor="promo-code">Промокод</label>
              <div className="promo-control">
                <input
                  id="promo-code"
                  type="text"
                  value={promoInput}
                  onChange={(event) => setPromoInput(event.target.value)}
                  placeholder={PROMO_CODE}
                  autoComplete="off"
                />
                <button className="secondary-button" type="submit">Применить</button>
              </div>
              <p className={`promo-message${promoError ? ' is-error' : ''}`} role="status">
                {promoMessage || (promoCode ? 'Скидка 10% применена.' : `Введите ${PROMO_CODE} для скидки 10%.`)}
              </p>
              {promoCode && <button type="button" className="remove-button" onClick={clearPromo}>Убрать промокод</button>}
            </form>
            {discount > 0 && <div className="summary-row discount-row"><span>Скидка (SALE10)</span><span>−{formatPrice(discount)}</span></div>}
            <div className="summary-divider" />
            <div className="summary-total"><span>Итого</span><strong>{formatPrice(total)}</strong></div>
          </aside>
        </div>
      ) : (
        <div className="empty-state cart-empty">
          <span className="empty-state-icon" aria-hidden="true">▱</span>
          <h2>Корзина пока пуста</h2>
          <p>Выберите товары в каталоге, чтобы вернуться к ним здесь.</p>
          <button type="button" className="primary-button" onClick={() => navigate('/')}>Перейти в каталог</button>
        </div>
      )}
    </main>
  );
}

function App() {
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
    window.history.pushState({}, '', path);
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

export default App;
