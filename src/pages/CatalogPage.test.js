import React from 'react';
import CatalogPage from './CatalogPage';
import { change, click, render } from '../testUtils/react';

const products = [
  {
    id: 1,
    name: 'Футболка',
    brand: 'Basic Club',
    colors: [{ id: 1, name: 'черный', price: '120.00', sizes: [1], images: ['/shirt.png'] }],
  },
  {
    id: 2,
    name: 'Худи',
    brand: 'North Street',
    colors: [{ id: 1, name: 'черный', price: '230.00', sizes: [2], images: ['/hoodie.png'] }],
  },
  {
    id: 3,
    name: 'Пальто',
    brand: 'WarmLine',
    colors: [{ id: 1, name: 'черный', price: '350.00', sizes: [], images: ['/coat.png'] }],
  },
];

function visibleNames(container) {
  return Array.from(container.querySelectorAll('.product-name')).map((item) => item.textContent);
}

test('catalog searches, filters by stock, and sorts by minimum price', () => {
  const view = render(<CatalogPage products={products} navigate={jest.fn()} />);
  const search = view.container.querySelector('input[type="search"]');

  change(search, { value: 'худи' });
  expect(visibleNames(view.container)).toEqual(['Худи']);

  change(search, { value: '' });
  change(view.container.querySelector('input[type="checkbox"]'), { checked: true });
  expect(visibleNames(view.container)).toEqual(['Футболка', 'Худи']);

  change(view.container.querySelector('select'), { value: 'desc' });
  expect(visibleNames(view.container)).toEqual(['Худи', 'Футболка']);
});

test('catalog card navigates to the matching product', () => {
  const navigate = jest.fn();
  const view = render(<CatalogPage products={products} navigate={navigate} />);

  click(view.container.querySelector('.product-card'));
  expect(navigate).toHaveBeenCalledWith('/products/1');
});
