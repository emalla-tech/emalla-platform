import { createElement, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, Star } from 'lucide-react';
import { getProductPrimaryImage, handleProductImageError } from '../../lib/productImages';
import type { Product } from '../../types';

const CATEGORY_ID = '20';
const PRODUCTS_PER_PAGE = 6;
const MAX_PAGES = 3;
const AUTOPLAY_MS = 5000;
const priceFormat = new Intl.NumberFormat('en-RW', { maximumFractionDigits: 2 });

export default function NetworkingProductShelf({ products }: { products: Product[] }) {
  const items = products.filter((product) => product.category === CATEGORY_ID).slice(0, PRODUCTS_PER_PAGE * MAX_PAGES);
  const pages = Array.from({ length: Math.ceil(items.length / PRODUCTS_PER_PAGE) }, (_, index) =>
    items.slice(index * PRODUCTS_PER_PAGE, (index + 1) * PRODUCTS_PER_PAGE)
  );
  if (pages.length === 0) return null;

  return createElement(NetworkingCarousel, { key: pages.length, pages });
}

function NetworkingCarousel({ pages }: { pages: Product[][] }) {
  const pageCount = pages.length;
  const canRotate = pageCount > 1;
  const [position, setPosition] = useState(canRotate ? 1 : 0);
  const [isMoving, setIsMoving] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const activePage = canRotate ? ((position - 1 + pageCount) % pageCount) + 1 : 1;
  const slides = canRotate ? [pages[pageCount - 1], ...pages, pages[0]] : pages;

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduceMotion(preference.matches);
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!canRotate || paused || hovered || focused || reduceMotion || isMoving) return;
    const timer = window.setInterval(() => {
      if (document.hidden || touchStart.current) return;
      setPosition(position + 1);
      setIsMoving(true);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [canRotate, position, paused, hovered, focused, reduceMotion, isMoving]);

  useEffect(() => {
    if (!isMoving) return;
    // The end slides are copies used only for the wrap animation.
    const timer = window.setTimeout(() => {
      if (position === 0) setPosition(pageCount);
      if (position === pageCount + 1) setPosition(1);
      setIsMoving(false);
    }, reduceMotion ? 0 : 520);
    return () => window.clearTimeout(timer);
  }, [isMoving, pageCount, position, reduceMotion]);

  const move = (direction: -1 | 1) => {
    if (!canRotate || isMoving) return;
    if (reduceMotion) {
      setPosition(((activePage - 1 + direction + pageCount) % pageCount) + 1);
      return;
    }
    setPosition(position + direction);
    setIsMoving(true);
  };

  return (
    <section className="bg-[#f8f6f1] px-4 pb-12 sm:px-6 lg:px-8" aria-labelledby="networking-shelf-title">
      <div
        className="mx-auto max-w-[1536px] rounded-[26px] border border-slate-200 bg-white px-4 py-5 sm:px-6 sm:py-6"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h2 id="networking-shelf-title" className="text-xl font-black tracking-tight text-slate-950 sm:text-2xl">
            Networking &amp; Internet Equipment
          </h2>
          <div className="flex items-center gap-3">
            <Link
              to={`/shop?category=${CATEGORY_ID}`}
              aria-label="View all networking and internet equipment"
              className="inline-flex items-center gap-1.5 rounded-sm py-2 text-sm font-bold text-orange-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
            >
              View all <ArrowRight size={16} aria-hidden="true" />
            </Link>
            {canRotate && (
              <div className="flex items-center gap-1.5">
                <span className="mr-1 whitespace-nowrap text-xs font-semibold tabular-nums text-slate-600">
                  Page {activePage} of {pageCount}
                </span>
                {!reduceMotion && (
                  <button
                    type="button"
                    onClick={() => setPaused(!paused)}
                    aria-label={paused ? 'Play networking carousel' : 'Pause networking carousel'}
                    className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 text-slate-900 hover:border-orange-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
                  >
                    {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
                  </button>
                )}
                {([-1, 1] as const).map((direction) => {
                  const PreviousOrNext = direction === -1 ? ChevronLeft : ChevronRight;
                  return (
                    <button
                      key={direction}
                      type="button"
                      onClick={() => move(direction)}
                      aria-label={direction === -1 ? 'Previous networking products' : 'Next networking products'}
                      aria-controls="networking-shelf-products"
                      className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 text-slate-900 hover:border-orange-400 hover:text-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
                    >
                      <PreviousOrNext size={18} aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div
          id="networking-shelf-products"
          className="touch-pan-y overflow-clip"
          onTouchStart={(event) => {
            const touch = event.touches[0];
            touchStart.current = { x: touch.clientX, y: touch.clientY };
          }}
          onTouchCancel={() => { touchStart.current = null; }}
          onTouchEnd={(event) => {
            const start = touchStart.current;
            touchStart.current = null;
            if (!start) return;
            const touch = event.changedTouches[0];
            const distance = touch.clientX - start.x;
            if (Math.abs(distance) > 45 && Math.abs(distance) > Math.abs(touch.clientY - start.y)) {
              move(distance < 0 ? 1 : -1);
            }
          }}
        >
          <div
            className={`flex ${isMoving && !reduceMotion ? 'transition-transform duration-500 ease-in-out' : ''}`}
            style={{ transform: `translateX(-${position * 100}%)` }}
          >
            {slides.map((items, index) => (
              <ul
                key={index}
                inert={index !== position}
                className="grid w-full shrink-0 grid-cols-2 auto-rows-fr gap-3 p-1 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6"
              >
                {items.map((product) => (
                  <li key={product.id} className="min-w-0">
                    <NetworkingProductCard product={product} />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function NetworkingProductCard({ product }: { product: Product }) {
  return (
    <Link
        to={`/product/${product.id}`}
        className="group flex h-full flex-col rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
      >
        <div className="aspect-square overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
          <img
            src={getProductPrimaryImage(product)}
            alt=""
            loading="lazy"
            decoding="async"
            onError={(event) => handleProductImageError(event, product.category)}
            className="h-full w-full object-contain p-3 motion-safe:transition-transform motion-safe:group-hover:scale-[1.04]"
          />
        </div>
        <div className="flex flex-1 flex-col px-1 pb-2 pt-2.5">
          <p className="line-clamp-2 min-h-10 break-words text-sm font-semibold leading-5 text-slate-800 group-hover:text-orange-700" title={product.name}>
            {product.name}
          </p>
          {Boolean(product.reviewsCount && product.rating > 0) && (
            <span className="mt-1 inline-flex items-center gap-1 text-xs text-slate-600">
              <Star size={13} className="fill-amber-500 text-amber-500" aria-hidden="true" />
              <span aria-label={`${product.rating} out of 5, ${product.reviewsCount} reviews`}>
                {product.rating} ({product.reviewsCount})
              </span>
            </span>
          )}
          <p className="mt-auto pt-2 text-sm font-black text-slate-950">
            {product.pricingType === 'quote' ? 'Price on request' : `RWF ${priceFormat.format(product.price)}`}
          </p>
        </div>
    </Link>
  );
}
