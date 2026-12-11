import React from 'react';
import ProductPage from './ProductPage';
import { click, render } from '../testUtils/react';

const product = {
  id: 1,
  name: 'Футболка',
  brand: 'Basic Club',
  colors: [
    { id: 1, name: 'черный', price: '123.00', description: 'Черная футболка', sizes: [1], images: ['/black-front.png', '/black-back.png'] },
    { id: 2, name: 'белый', price: '125.00', description: 'Белая футболка', sizes: [2, 3], images: ['/white-front.png', '/white-back.png'] },
  ],
};
const sizes = [
  { id: 1, name: 'XS', number: 44 },
  { id: 2, name: 'S', number: 46 },
  { id: 3, name: 'M', number: 48 },
];

test('product restores URL variant, disables unavailable sizes, and adds selected variant', () => {
  const updateVariant = jest.fn();
  const onAdd = jest.fn();
  const props = { product, sizes, navigate: jest.fn(), updateVariant, onAdd };
  const view = render(<ProductPage {...props} search="?color=2&size=2" />);

  expect(Array.from(view.container.querySelectorAll('.color-option')).find((button) => button.getAttribute('aria-pressed') === 'true').textContent.trim()).toBe('белый');
  expect(view.container.querySelector('.gallery-main img').getAttribute('src')).toBe('/white-front.png');

  const sizeButtons = Array.from(view.container.querySelectorAll('.size-option'));
  expect(sizeButtons[0].disabled).toBe(true);
  expect(sizeButtons[1].disabled).toBe(false);

  click(view.container.querySelector('.gallery-next'));
  expect(view.container.querySelector('.gallery-main img').getAttribute('src')).toBe('/white-back.png');

  click(view.container.querySelectorAll('.color-option')[0]);
  expect(updateVariant).toHaveBeenLastCalledWith(1, null);
  view.rerender(<ProductPage {...props} search="?color=1" />);

  click(view.container.querySelectorAll('.size-option')[0]);
  expect(updateVariant).toHaveBeenLastCalledWith(1, 1);
  view.rerender(<ProductPage {...props} search="?color=1&size=1" />);
  click(view.container.querySelector('.add-button'));
  expect(onAdd).toHaveBeenCalledWith(product, product.colors[0], sizes[0]);
});
