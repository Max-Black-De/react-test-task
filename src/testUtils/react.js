import { act, Simulate } from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';

global.IS_REACT_ACT_ENVIRONMENT = true;

const mountedRoots = [];

export function render(element) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => root.render(element));
  mountedRoots.push({ container, root });

  return {
    container,
    rerender(nextElement) {
      act(() => root.render(nextElement));
    },
    unmount() {
      act(() => root.unmount());
      container.remove();
      const index = mountedRoots.findIndex((entry) => entry.root === root);
      if (index !== -1) mountedRoots.splice(index, 1);
    },
  };
}

export function click(element) {
  act(() => Simulate.click(element, { button: 0 }));
}

export function submit(element) {
  act(() => Simulate.submit(element));
}

export function change(element, values) {
  act(() => Simulate.change(element, { target: values }));
}

export async function flushPromises() {
  await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
}

export function cleanup() {
  mountedRoots.forEach(({ container, root }) => {
    act(() => root.unmount());
    container.remove();
  });
  mountedRoots.length = 0;
}
