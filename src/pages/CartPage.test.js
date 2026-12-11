import React from 'react';
import CartPage from './CartPage';
import { change, click, render, submit } from '../testUtils/react';

const cart = [{
  key: '1:1:1',
  name: 'Футболка',
  color: 'черный',
  size: 'XS',
  image: '/shirt.png',
  price: 100,
  quantity: 2,
}];

test('cart applies promo, recalculates totals, changes quantity, and removes an item', () => {
  const onPromoCodeChange = jest.fn();
  const onQuantityChange = jest.fn();
  const onRemove = jest.fn();
  const props = {
    cart,
    onPromoCodeChange,
    onQuantityChange,
    onRemove,
    navigate: jest.fn(),
  };
  const view = render(<CartPage {...props} promoCode="" />);

  change(view.container.querySelector('#promo-code'), { value: 'sale10' });
  submit(view.container.querySelector('.promo-form'));
  expect(onPromoCodeChange).toHaveBeenCalledWith('SALE10');

  view.rerender(<CartPage {...props} promoCode="SALE10" />);
  expect(view.container.querySelector('.discount-row').textContent).toContain('20,00');
  expect(view.container.querySelector('.summary-total').textContent).toContain('180,00');

  click(view.container.querySelector('.quantity-control button:last-child'));
  expect(onQuantityChange).toHaveBeenCalledWith('1:1:1', 1);
  click(view.container.querySelector('.remove-button'));
  expect(onRemove).toHaveBeenCalledWith('1:1:1');
});

test('cart reports an invalid promo and offers a catalog link when empty', () => {
  const onPromoCodeChange = jest.fn();
  const view = render(<CartPage
    cart={cart}
    promoCode=""
    onPromoCodeChange={onPromoCodeChange}
    onQuantityChange={jest.fn()}
    onRemove={jest.fn()}
    navigate={jest.fn()}
  />);

  change(view.container.querySelector('#promo-code'), { value: 'UNKNOWN' });
  submit(view.container.querySelector('.promo-form'));
  expect(view.container.querySelector('[role="status"]').textContent).toBe('Промокод не найден.');
  expect(onPromoCodeChange).not.toHaveBeenCalled();

  const navigate = jest.fn();
  const emptyView = render(<CartPage
    cart={[]}
    promoCode=""
    onPromoCodeChange={jest.fn()}
    onQuantityChange={jest.fn()}
    onRemove={jest.fn()}
    navigate={navigate}
  />);
  click(emptyView.container.querySelector('.primary-button'));
  expect(navigate).toHaveBeenCalledWith('/');
});
