import React from 'react';
import App from './App';
import { getProducts, getSizes } from './services/api';
import { flushPromises, render, click } from './testUtils/react';

jest.mock('./services/api', () => ({
  getProducts: jest.fn(),
  getSizes: jest.fn(),
}));

const product = {
  id: 1,
  name: 'Футболка',
  brand: 'Basic Club',
  colors: [{ id: 1, name: 'черный', price: '100.00', description: 'Футболка', sizes: [1], images: ['/shirt.png'] }],
};
const sizes = [{ id: 1, name: 'XS', number: 44 }];

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState({}, '', '/');
  window.scrollTo = jest.fn();
  getProducts.mockReset().mockResolvedValue([product]);
  getSizes.mockReset().mockResolvedValue(sizes);
});

afterEach(() => {
  window.history.replaceState({}, '', '/');
});

test('app shows loading, then the not-found state for an unknown product', async () => {
  window.history.replaceState({}, '', '/products/999');
  const view = render(<App />);

  expect(view.container.querySelector('.loading-state').textContent).toContain('Загружаем каталог');
  await flushPromises();
  expect(view.container.textContent).toContain('Товар не найден');
});

test('app shows a recoverable message when the pseudo API fails', async () => {
  getProducts.mockRejectedValue(new Error('API unavailable'));
  const view = render(<App />);

  await flushPromises();
  expect(view.container.textContent).toContain('Не удалось загрузить каталог');
  expect(view.container.querySelector('.primary-button').textContent).toBe('Повторить');
});

test('header cart link navigates to the cart', async () => {
  const view = render(<App />);

  click(view.container.querySelector('.cart-link'));
  await flushPromises();
  expect(window.location.pathname).toBe('/cart');
  expect(view.container.textContent).toContain('Корзина пока пуста');
});

test('app restores the cart from localStorage and persists quantity changes', async () => {
  const savedLine = {
    key: '1:1:1',
    name: 'Футболка',
    color: 'черный',
    size: 'XS',
    image: '/shirt.png',
    price: 100,
    quantity: 2,
  };
  window.localStorage.setItem('az-academy-cart', JSON.stringify([savedLine]));
  window.history.replaceState({}, '', '/cart');
  const view = render(<App />);

  expect(view.container.querySelector('.cart-badge').textContent).toBe('2');
  await flushPromises();
  click(view.container.querySelector('.quantity-control button:last-child'));
  expect(JSON.parse(window.localStorage.getItem('az-academy-cart'))[0].quantity).toBe(3);

  view.unmount();
  const reloadedView = render(<App />);
  await flushPromises();
  expect(reloadedView.container.querySelector('.quantity-control span').textContent).toBe('3');
});
