import {
  addCartItem,
  getCartSummary,
  getMinimumPrice,
  hasAvailableStock,
  updateCartQuantity,
} from './catalog';

test('catalog stock and cart totals use the selected product variant', () => {
  const product = {
    colors: [
      { price: '125.00', sizes: [] },
      { price: '120.00', sizes: [1, 2] },
    ],
  };
  expect(getMinimumPrice(product)).toBe(120);
  expect(hasAvailableStock(product)).toBe(true);

  const line = { key: '1:2:1', name: 'Футболка', price: 120 };
  let cart = addCartItem([], line);
  cart = addCartItem(cart, line);
  expect(getCartSummary(cart)).toEqual({ quantity: 2, total: 240 });

  cart = updateCartQuantity(cart, line.key, -4);
  expect(cart[0].quantity).toBe(1);
});
