import React from 'react';
import AppLink from './AppLink';
import formatPrice from '../utils/formatPrice';
import { getCartSummary, getPromoDiscount } from '../utils/catalog';

export default function Header({ navigate, cart, promoCode }) {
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
