import React, { useEffect, useState } from 'react';
import formatPrice from '../utils/formatPrice';
import { getVariantSelection } from '../utils/catalog';
import { getAppHref } from '../utils/routes';

const COLOR_SWATCHES = {
  'черный': '#252525',
  'белый': '#fff',
  'серый': '#a1a4a1',
  'желтый': '#e5b72f',
  'синий': '#334665',
  'бежевый': '#c9b69a',
  'хаки': '#77795b',
  'графит': '#565b60',
};

export default function ProductPage({ product, sizes, onAdd, navigate, search, updateVariant }) {
  const [imageIndex, setImageIndex] = useState(0);
  const [added, setAdded] = useState(false);
  const { color: selectedColor, size: selectedSize } = getVariantSelection(product, sizes, search);
  const selectedColorId = selectedColor?.id;
  const selectedSizeId = selectedSize?.id;
  const images = selectedColor?.images || [];

  useEffect(() => {
    setImageIndex(0);
    setAdded(false);
  }, [selectedColorId, selectedSizeId]);

  function chooseColor(colorId) {
    updateVariant(colorId, null);
    setAdded(false);
  }

  function changeImage(direction) {
    if (images.length < 2) return;
    setImageIndex((current) => (current + direction + images.length) % images.length);
  }

  return (
    <main className="page-shell">
      <button className="back-link" type="button" onClick={() => navigate('/')}>
        <span aria-hidden="true">←</span> Назад в каталог
      </button>
      <div className="detail-layout">
        <section className="gallery" aria-label="Изображения товара">
          <div className="gallery-main">
            {images.length ? (
              <img src={getAppHref(images[imageIndex] || images[0])} alt={`${product.name}, ${selectedColor.name}`} />
            ) : (
              <div className="image-placeholder">A—Z</div>
            )}
            {images.length > 1 && (
              <>
                <button className="gallery-arrow gallery-previous" type="button" onClick={() => changeImage(-1)} aria-label="Предыдущее фото">←</button>
                <button className="gallery-arrow gallery-next" type="button" onClick={() => changeImage(1)} aria-label="Следующее фото">→</button>
              </>
            )}
          </div>
          {images.length > 1 && (
            <div className="gallery-dots" aria-label="Выбрать фото">
              {images.map((image, index) => (
                <button
                  key={image}
                  type="button"
                  className={`gallery-dot${imageIndex === index ? ' is-active' : ''}`}
                  onClick={() => setImageIndex(index)}
                  aria-label={`Фото ${index + 1}`}
                  aria-pressed={imageIndex === index}
                />
              ))}
            </div>
          )}
        </section>

        <section className="product-details">
          <p className="eyebrow">{product.brand}</p>
          <h1>{product.name}</h1>
          <p className="detail-price">{formatPrice(Number(selectedColor?.price || 0))}</p>
          {selectedColor?.description && <p className="product-description">{selectedColor.description}</p>}

          <fieldset className="option-group">
            <legend>Цвет <span>{selectedColor?.name}</span></legend>
            <div className="color-options">
              {product.colors.map((color) => (
                <button
                  key={color.id}
                  type="button"
                  className={`color-option${selectedColorId === color.id ? ' is-selected' : ''}`}
                  onClick={() => chooseColor(color.id)}
                  aria-pressed={selectedColorId === color.id}
                >
                  <span className="color-swatch" style={{ backgroundColor: COLOR_SWATCHES[color.name] || '#aaa' }} aria-hidden="true" />
                  {color.name}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="option-group size-group">
            <legend>Размер <span>{selectedSize ? selectedSize.name : 'Выберите размер'}</span></legend>
            <div className="size-options">
              {sizes.map((size) => {
                const available = selectedColor?.sizes.some((id) => String(id) === String(size.id));
                return (
                  <button
                    key={size.id}
                    type="button"
                    disabled={!available}
                    className={`size-option${selectedSizeId === size.id ? ' is-selected' : ''}`}
                    onClick={() => { updateVariant(selectedColor.id, size.id); setAdded(false); }}
                    aria-pressed={selectedSizeId === size.id}
                    title={available ? `${size.name}, ${size.number}` : 'Нет в наличии'}
                  >
                    {size.name}
                  </button>
                );
              })}
            </div>
            <p className="field-hint">Размеры с серой отметкой недоступны для выбранного цвета.</p>
          </fieldset>

          <button
            type="button"
            className="primary-button add-button"
            disabled={!selectedColor || !selectedSize}
            onClick={() => { onAdd(product, selectedColor, selectedSize); setAdded(true); }}
          >
            {added ? 'Добавлено в корзину' : 'Добавить в корзину'}
          </button>
        </section>
      </div>
    </main>
  );
}
