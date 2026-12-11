import React, { useState } from 'react';
import formatPrice from '../utils/formatPrice';
import { getCartSummary, getPromoDiscount, PROMO_CODE } from '../utils/catalog';
import { getAppHref } from '../utils/routes';

export default function CartPage({ cart, onQuantityChange, onRemove, navigate, promoCode, onPromoCodeChange }) {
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
                  {item.image ? <img src={getAppHref(item.image)} alt={item.name} /> : <span className="image-placeholder">A—Z</span>}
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
            {discount > 0 && <div className="summary-row discount-row"><span>Скидка ({PROMO_CODE})</span><span>−{formatPrice(discount)}</span></div>}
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
