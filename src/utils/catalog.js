export const PROMO_CODE = 'SALE10';

export function getMinimumPrice(product) {
  const prices = product.colors.map((color) => Number(color.price)).filter(Number.isFinite);
  return prices.length ? Math.min(...prices) : 0;
}

export function hasAvailableStock(product) {
  return product.colors.some((color) => Array.isArray(color.sizes) && color.sizes.length > 0);
}

export function addCartItem(cart, item) {
  const existingItem = cart.find((cartItem) => cartItem.key === item.key);
  if (!existingItem) return [...cart, { ...item, quantity: 1 }];
  return cart.map((cartItem) => (
    cartItem.key === item.key
      ? { ...cartItem, quantity: cartItem.quantity + 1 }
      : cartItem
  ));
}

export function updateCartQuantity(cart, key, difference) {
  return cart.map((item) => (
    item.key === key
      ? { ...item, quantity: Math.max(1, item.quantity + difference) }
      : item
  ));
}

export function getCartSummary(cart) {
  return cart.reduce((summary, item) => ({
    quantity: summary.quantity + item.quantity,
    total: summary.total + item.price * item.quantity,
  }), { quantity: 0, total: 0 });
}

export function getVariantSelection(product, sizes, search) {
  const params = new URLSearchParams(search);
  const color = product.colors.find((item) => String(item.id) === params.get('color')) || product.colors[0] || null;
  const size = sizes.find((item) => (
    String(item.id) === params.get('size') &&
    color?.sizes.some((id) => String(id) === String(item.id))
  )) || null;
  return { color, size };
}

export function updateVariantSearch(search, colorId, sizeId) {
  const params = new URLSearchParams(search);
  if (colorId == null) params.delete('color');
  else params.set('color', String(colorId));
  if (sizeId == null) params.delete('size');
  else params.set('size', String(sizeId));
  const query = params.toString();
  return query ? `?${query}` : '';
}

export function getPromoDiscount(subtotal, promoCode) {
  return promoCode === PROMO_CODE ? Math.round(subtotal * 10) / 100 : 0;
}

export function readCart(storageKey) {
  try {
    const savedCart = JSON.parse(window.localStorage.getItem(storageKey) || '[]');
    if (!Array.isArray(savedCart)) return [];

    return savedCart
      .filter((item) => (
        item &&
        typeof item.key === 'string' &&
        Number.isFinite(Number(item.price)) &&
        Number.isFinite(Number(item.quantity)) &&
        Number(item.quantity) > 0
      ))
      .map((item) => ({
        key: item.key,
        name: String(item.name || 'Товар'),
        color: String(item.color || ''),
        size: String(item.size || ''),
        image: typeof item.image === 'string' ? item.image : '',
        price: Number(item.price),
        quantity: Math.max(1, Math.floor(Number(item.quantity))),
      }));
  } catch {
    return [];
  }
}
