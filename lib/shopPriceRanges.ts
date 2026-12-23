import type { Product } from '../types';

export const SHOP_PRICE_RANGES = [
  { id: 'under-50000', label: 'Under RWF 50k', min: 0, max: 50000 },
  { id: '50000-150000', label: 'RWF 50k - 150k', min: 50000, max: 150000 },
  { id: '150000-500000', label: 'RWF 150k - 500k', min: 150000, max: 500000 },
  { id: 'above-500000', label: 'Above RWF 500k', min: 500000, max: Infinity }
];

export const productMatchesPriceRange = (product: Pick<Product, 'price' | 'pricingType'>, rangeId: string) => {
  const range = SHOP_PRICE_RANGES.find((entry) => entry.id === rangeId);
  if (!range) return true;
  return product.pricingType !== 'quote' && product.price >= range.min && product.price <= range.max;
};
