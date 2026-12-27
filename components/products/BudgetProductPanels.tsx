import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { getProductPrimaryImage, handleProductImageError } from '../../lib/productImages';
import { productMatchesPriceRange } from '../../lib/shopPriceRanges';
import type { Product } from '../../types';

const BUDGET_PANELS = [
  { id: 'under-50000', label: 'Up to RWF 50,000', surface: 'bg-[#fff1df]' },
  { id: '50000-150000', label: 'RWF 50,000-150,000', surface: 'bg-[#eaf1fc]' },
  { id: '150000-500000', label: 'RWF 150,000-500,000', surface: 'bg-[#e8f4ec]' }
];

const priceFormat = new Intl.NumberFormat('en-RW', { maximumFractionDigits: 2 });

export default function BudgetProductPanels({ products }: { products: Product[] }) {
  const available = products.filter((product) => !product.status || product.status === 'approved');
  const ranked = available.sort((left, right) =>
    Number(right.stock > 0) - Number(left.stock > 0)
    || Number(Boolean(right.featured)) - Number(Boolean(left.featured))
  );
  const selectedIds = new Set<string>();
  const panels = BUDGET_PANELS.map((panel) => {
    const items: Product[] = [];
    // A boundary price can match two Shop filters, but its tile should only appear once.
    for (const product of ranked) {
      if (selectedIds.has(product.id) || !productMatchesPriceRange(product, panel.id)) continue;
      selectedIds.add(product.id);
      items.push(product);
      if (items.length === 4) break;
    }
    return { ...panel, items };
  }).filter(({ items }) => items.length > 0);

  if (panels.length === 0) return null;

  return (
    <section className="bg-[#f8f6f1] px-4 pb-12 sm:px-6 lg:px-8" aria-labelledby="shop-by-budget-title">
      <div className="mx-auto max-w-[1536px]">
        <h2 id="shop-by-budget-title" className="mb-4 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">
          Shop by Budget
        </h2>
        <div className="grid gap-4 md:grid-cols-[repeat(auto-fit,minmax(19rem,1fr))]">
          {panels.map(({ id, label, surface, items }) => (
            <article key={id} className="min-w-0 rounded-[26px] border border-slate-200 bg-white p-4 shadow-sm sm:p-5" aria-labelledby={`budget-${id}-title`}>
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 id={`budget-${id}-title`} className="text-base font-black tracking-tight text-slate-950 sm:text-lg">{label}</h3>
                <Link
                  to={`/shop?price=${id}`}
                  aria-label={`View all products: ${label}`}
                  className="inline-flex shrink-0 items-center gap-1 rounded-sm py-2 text-sm font-bold text-orange-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
                >
                  View all <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
              <ul className="grid grid-cols-2 gap-x-3 gap-y-4">
                {items.map((product) => (
                  <li key={product.id} className="min-w-0">
                    <Link
                      to={`/product/${product.id}`}
                      className="group flex h-full flex-col rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
                    >
                      <div className={`aspect-[4/3] overflow-hidden rounded-xl ${surface}`}>
                        <img
                          src={getProductPrimaryImage(product)}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          onError={(event) => handleProductImageError(event, product.category)}
                          className="h-full w-full object-contain p-3 motion-safe:transition-transform motion-safe:group-hover:scale-[1.04]"
                        />
                      </div>
                      <p className="mt-2 line-clamp-2 min-h-10 break-words text-sm font-semibold leading-5 text-slate-800 group-hover:text-orange-700" title={product.name}>
                        {product.name}
                      </p>
                      <p className="mt-auto pt-1 text-sm font-black text-slate-950">RWF {priceFormat.format(product.price)}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
