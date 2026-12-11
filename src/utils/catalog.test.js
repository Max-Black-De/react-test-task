import {
  addCartItem,
  getCartSummary,
  getMinimumPrice,
  getPromoDiscount,
  getVariantSelection,
  hasAvailableStock,
  readCart,
  updateVariantSearch,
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

  const sizes = [{ id: 1, name: 'XS' }, { id: 2, name: 'S' }];
  const selection = getVariantSelection({
    colors: [{ id: 1, sizes: [1] }, { id: 2, sizes: [2] }],
  }, sizes, '?color=2&size=2');
  expect(selection.color.id).toBe(2);
  expect(selection.size.id).toBe(2);
  expect(updateVariantSearch('?color=1&size=1&source=catalog', 2, null)).toBe('?color=2&source=catalog');
  expect(getPromoDiscount(1000, 'SALE10')).toBe(100);
  expect(getPromoDiscount(1000, '')).toBe(0);
});

test('cart restoration sanitizes malformed saved lines', () => {
  const storageKey = 'catalog-test-cart';
  window.localStorage.setItem(storageKey, JSON.stringify([
    { key: '1:1:1', name: 'Футболка', price: '120', quantity: '2.8' },
    { key: 'invalid-price', price: 'bad', quantity: 1 },
    { key: 'invalid-quantity', price: 90, quantity: 0 },
  ]));

  expect(readCart(storageKey)).toEqual([{
    key: '1:1:1',
    name: 'Футболка',
    color: '',
    size: '',
    image: '',
    price: 120,
    quantity: 2,
  }]);
  window.localStorage.removeItem(storageKey);
});
