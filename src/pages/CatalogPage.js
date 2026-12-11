import React, { useState } from 'react';
import AppLink from '../components/AppLink';
import formatPrice from '../utils/formatPrice';
import { getMinimumPrice, hasAvailableStock } from '../utils/catalog';
import { getAppHref } from '../utils/routes';

export default function CatalogPage({ products, navigate }) {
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
                  {image ? <img src={getAppHref(image)} alt={product.name} className="product-image" /> : <span className="image-placeholder">A—Z</span>}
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
