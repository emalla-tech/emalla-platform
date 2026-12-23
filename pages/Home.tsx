
import React, { useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES } from '../constants';
import { ShoppingBag, ArrowRight, ShieldCheck, Truck, Zap, Store, ChevronLeft, ChevronRight } from 'lucide-react';
import { useProducts } from '../hooks/useProducts';
import { getProductPrimaryImage, handleProductImageError } from '../lib/productImages';
import { productMatchesPriceRange } from '../lib/shopPriceRanges';
import { useLanguage } from '../i18n/LanguageContext';
import { Product } from '../types';

interface HomeProps {
  onAddToCart: (item: { productId: string; quantity: number }) => void;
}

interface HeroPromotion {
  eyebrow: string;
  title: string;
  description: string;
  href: string;
  cta: string;
  theme: string;
  dark?: boolean;
  product?: Product;
  products?: Product[];
}

interface CollectionCategoryDefinition {
  categoryId: string;
  label: string;
  terms: string[];
  fallbackImage: string;
}

interface HomeCollectionTile {
  key: string;
  label: string;
  meta?: string;
  href: string;
  image: string;
  category: string;
  imageFit: 'cover' | 'contain';
}

interface HomeCollectionPanel {
  title: string;
  href: string;
  tiles: HomeCollectionTile[];
}

const HOME_COLLECTION_DEFINITIONS: Array<{
  title: string;
  href: string;
  categories: CollectionCategoryDefinition[];
}> = [
  {
    title: 'Tech & office',
    href: '/shop?category=1',
    categories: [
      {
        categoryId: '9',
        label: 'Phones & tablets',
        terms: ['phone', 'smartphone', 'tablet'],
        fallbackImage: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&q=82&w=700'
      },
      {
        categoryId: '8',
        label: 'Computers',
        terms: ['laptop', 'computer', 'desktop', 'monitor'],
        fallbackImage: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&q=82&w=700'
      },
      {
        categoryId: '20',
        label: 'Networking',
        terms: ['router', 'network', 'switch', 'wifi'],
        fallbackImage: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&q=82&w=700'
      },
      {
        categoryId: '26',
        label: 'Printers & office',
        terms: ['printer', 'scanner', 'office'],
        fallbackImage: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&q=82&w=700'
      }
    ]
  },
  {
    title: 'Home & lifestyle',
    href: '/shop?category=3',
    categories: [
      {
        categoryId: '3',
        label: 'Home & living',
        terms: ['home', 'kitchen', 'decor', 'bedding'],
        fallbackImage: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=82&w=700'
      },
      {
        categoryId: '10',
        label: 'Home appliances',
        terms: ['appliance', 'television', 'fridge', 'kettle'],
        fallbackImage: 'https://images.unsplash.com/photo-1588854337115-1c67d9247e4d?auto=format&fit=crop&q=82&w=700'
      },
      {
        categoryId: '5',
        label: 'Beauty & care',
        terms: ['beauty', 'skin', 'hair', 'perfume'],
        fallbackImage: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=82&w=700'
      },
      {
        categoryId: '14',
        label: 'Sports & fitness',
        terms: ['fitness', 'sport', 'gym', 'training'],
        fallbackImage: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&q=82&w=700'
      }
    ]
  },
  {
    title: 'Build & grow',
    href: '/shop?category=16',
    categories: [
      {
        categoryId: '16',
        label: 'Tools & hardware',
        terms: ['tool', 'hardware', 'drill', 'repair'],
        fallbackImage: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&q=82&w=700'
      },
      {
        categoryId: '17',
        label: 'Construction',
        terms: ['construction', 'building', 'cement', 'safety'],
        fallbackImage: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=82&w=700'
      },
      {
        categoryId: '22',
        label: 'Agriculture',
        terms: ['agriculture', 'farm', 'seed', 'irrigation'],
        fallbackImage: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=82&w=700'
      },
      {
        categoryId: '23',
        label: 'Business supplies',
        terms: ['business', 'industrial', 'professional', 'bulk'],
        fallbackImage: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&q=82&w=700'
      }
    ]
  }
];

interface ProductShowcaseDefinition {
  label: string;
  image: string;
  categoryId: string;
  searchTerms: string[];
  modelName?: RegExp;
  surface: string;
}

const PRODUCT_SHOWCASE_PANELS: Array<{
  title: string;
  products: ProductShowcaseDefinition[];
}> = [
  {
    title: 'Cameras & connectivity',
    products: [
      {
        label: 'Security cameras',
        image: '/promotions/tapo-security-camera.png',
        categoryId: '19',
        searchTerms: ['security camera', 'cctv camera', 'tapo'],
        modelName: /^(?:tp link )?tapo c210(?: |$)/,
        surface: 'bg-[#ffc86e]'
      },
      {
        label: 'Action cameras',
        image: '/promotions/action-camera.png',
        categoryId: '1',
        searchTerms: ['action camera', 'gimbal camera', 'pocket camera'],
        surface: 'bg-[#c7d7ff]'
      },
      {
        label: 'Digital cameras',
        image: '/promotions/sony-camera.png',
        categoryId: '1',
        searchTerms: ['mirrorless camera', 'digital camera', 'mirrorless'],
        modelName: /^sony (?:alpha |α ?)?(?:a ?)?6000(?: |$)/,
        surface: 'bg-[#dce8f8]'
      },
      {
        label: 'Wi-Fi routers',
        image: '/promotions/tplink-archer-ge800.png',
        categoryId: '20',
        searchTerms: ['archer ge800', 'be19000', 'router'],
        modelName: /^(?:tp ?link )?(?:be19000 )?archer ge ?800(?: |$)/,
        surface: 'bg-[#fedfd4]'
      }
    ]
  },
  {
    title: 'Mobile & entertainment',
    products: [
      {
        label: 'Smartphones',
        image: '/promotions/samsung-smartphone.png',
        categoryId: '9',
        searchTerms: ['samsung galaxy', 'smartphone'],
        surface: 'bg-[#d5eef2]'
      },
      {
        label: 'Portable audio',
        image: '/promotions/jbl-speaker.png',
        categoryId: '1',
        searchTerms: ['bluetooth speaker', 'portable speaker', 'speaker'],
        surface: 'bg-[#bfe9e2]'
      },
      {
        label: 'Smartwatches',
        image: '/promotions/smart-watch.png',
        categoryId: '1',
        searchTerms: ['smartwatch', 'smart watch', 'fitness watch'],
        surface: 'bg-[#d8eddf]'
      },
      {
        label: 'TV streaming boxes',
        image: '/promotions/xiaomi-tv-box-s.png',
        categoryId: '21',
        searchTerms: ['xiaomi tv box', 'tv box', 'streaming box'],
        modelName: /^xiaomi (?:mi )?tv box s (?:2nd gen(?:eration)?|gen 2|second generation)(?: |$)/,
        surface: 'bg-[#ffe6bd]'
      }
    ]
  },
  {
    title: 'Everyday essentials',
    products: [
      {
        label: 'Printer ink',
        image: '/promotions/printer-refill-ink.png',
        categoryId: '26',
        searchTerms: ['refill ink', 'printer ink', 'ink bottle'],
        surface: 'bg-[#ffe0e8]'
      },
      {
        label: 'USB-C hubs',
        image: '/promotions/usb-c-hub.png',
        categoryId: '8',
        searchTerms: ['usb-c hub', 'usb hub', 'type-c hub', '8-in-1 adapter'],
        surface: 'bg-[#e2e8ff]'
      },
      {
        label: 'Power banks',
        image: '/promotions/power-bank.png',
        categoryId: '1',
        searchTerms: ['power bank', 'portable charger', 'powerbank'],
        surface: 'bg-slate-950'
      },
      {
        label: 'Alarm clocks',
        image: '/promotions/alarm-clock.png',
        categoryId: '3',
        searchTerms: ['alarm clock', 'twin bell'],
        surface: 'bg-[#e8edcb]'
      }
    ]
  }
];

const getShowcaseHref = (definition: ProductShowcaseDefinition, products: Product[]) => {
  const categoryProducts = products.filter((product) => product.category === definition.categoryId);
  const modelMatches = definition.modelName ? categoryProducts.filter((product) => {
    const name = product.name.toLowerCase().replace(/[^a-z0-9α]+/g, ' ').trim();
    return definition.modelName?.test(name)
      && !/\b(?:accessory|adapter|battery|case|charger|cover|filter|mount|replacement|strap|skin)\b/.test(name)
      && (!/\bremote\b/.test(name) || /\b(?:with|includes?) (?:a )?remote\b/.test(name));
  }) : [];

  if (modelMatches.length === 1) return `/product/${modelMatches[0].id}`;

  const search = definition.searchTerms.find((term) => categoryProducts.some((product) =>
    [product.name, product.subcategory].some((value) => value?.toLowerCase().includes(term))
  ));
  const categoryHref = `/shop?category=${definition.categoryId}`;
  return search ? `${categoryHref}&search=${encodeURIComponent(search)}` : categoryHref;
};

const BUDGET_TILES = [
  { id: 'under-50000', label: 'Up to RWF 50,000', surface: 'bg-[#fff1df] hover:border-orange-300' },
  { id: '50000-150000', label: 'RWF 50,000-150,000', surface: 'bg-[#eaf1fc] hover:border-blue-300' },
  { id: '150000-500000', label: 'RWF 150,000-500,000', surface: 'bg-[#e8f4ec] hover:border-emerald-300' }
];

const TRUSTED_BRANDS = [
  { name: 'HP', logo: '/brands/hp.svg' },
  { name: 'Dell', logo: '/brands/dell.svg' },
  { name: 'Lenovo', logo: '/brands/lenovo.svg', wordmark: true },
  { name: 'Apple', logo: '/brands/apple.svg' },
  { name: 'Epson', logo: '/brands/epson.svg', wordmark: true },
  { name: 'Samsung', logo: '/brands/samsung.svg', wordmark: true },
  { name: 'Cisco', logo: '/brands/cisco.svg', wordmark: true },
  { name: 'TP-Link', logo: '/brands/tplink.svg' },
  { name: 'Canon', logo: '/brands/canon.svg', wordmark: true },
  { name: 'Hikvision', logo: '/brands/hikvision.svg', wordmark: true },
  { name: 'D-Link', logo: '/brands/dlink.svg', wordmark: true },
  { name: 'OfficePoint', logo: '/brands/officepoint.svg', wordmark: true },
  { name: 'Brother', logo: '/brands/brother.svg', wordmark: true },
  { name: 'Lightwave', logo: '/brands/lightwave.svg', wordmark: true },
];

const getProductTimestamp = (product: Product) => {
  const datedProduct = product as Product & { createdAt?: string; updatedAt?: string };
  const value = datedProduct.updatedAt || datedProduct.createdAt || '';
  const timestamp = value ? new Date(value).getTime() : 0;
  return Number.isFinite(timestamp) ? timestamp : 0;
};

const Home: React.FC<HomeProps> = () => {
  const heroTrackRef = useRef<HTMLDivElement>(null);
  const products = useProducts();
  const { t } = useLanguage();
  const availableBudgetTiles = BUDGET_TILES.filter(({ id }) =>
    products.some((product) => productMatchesPriceRange(product, id))
  );
  const featuredProducts = useMemo(
    () => [...products].sort((left, right) => Number(Boolean(right.featured)) - Number(Boolean(left.featured))).slice(0, 8),
    [products]
  );
  const newArrivalProducts = useMemo(
    () => [...products].sort((left, right) => getProductTimestamp(right) - getProductTimestamp(left)).slice(0, 4),
    [products]
  );
  const lenovoIdeaTabProduct = useMemo(
    () => products.find((product) => {
      const searchable = [product.name, product.description, ...(product.tags || [])]
        .join(' ')
        .toLowerCase();
      return searchable.includes('lenovo') && (searchable.includes('idea tab') || searchable.includes('tablet'));
    }),
    [products]
  );
  const heroPromotions = useMemo<HeroPromotion[]>(() => {
    const availableProducts = products.filter((product) => product.stock > 0 || product.pricingType === 'quote');
    const reservedProductIds = new Set<string>();
    const reserveProduct = (product?: Product) => {
      if (!product || reservedProductIds.has(product.id)) return undefined;
      reservedProductIds.add(product.id);
      return product;
    };
    const pickMixedProducts = () => {
      const seenGroups = new Set<string>();
      const selectedProducts: Product[] = [];

      for (const product of availableProducts) {
        if (reservedProductIds.has(product.id)) continue;
        const groupKey = `${product.category}-${product.subcategory || product.name.split(' ')[0]}`.toLowerCase();
        if (seenGroups.has(groupKey)) continue;
        seenGroups.add(groupKey);
        selectedProducts.push(product);
        reservedProductIds.add(product.id);
        if (selectedProducts.length === 4) break;
      }

      if (selectedProducts.length < 4) {
        for (const product of availableProducts) {
          if (reservedProductIds.has(product.id)) continue;
          selectedProducts.push(product);
          reservedProductIds.add(product.id);
          if (selectedProducts.length === 4) break;
        }
      }

      return selectedProducts;
    };
    const pickProductByTerms = (terms: string[], fallbackIndex: number) => {
      const matchedProduct = availableProducts.find((product) => {
        if (reservedProductIds.has(product.id)) return false;
        const searchable = [
          product.name,
          product.description,
          product.subcategory,
          ...(product.tags || [])
        ].join(' ').toLowerCase();

        return terms.some((term) => searchable.includes(term));
      });

      const fallbackProduct = [
        featuredProducts[fallbackIndex],
        ...featuredProducts,
        availableProducts[fallbackIndex],
        ...availableProducts,
        products[fallbackIndex],
        ...products
      ].find((product) => product && !reservedProductIds.has(product.id));

      return reserveProduct(matchedProduct || fallbackProduct);
    };
    const pickProductsByTerms = (terms: string[], count: number) => {
      const matchesTerms = (product: Product) => {
        const searchable = [product.name, product.description, product.subcategory, ...(product.tags || [])]
          .join(' ')
          .toLowerCase();
        return terms.some((term) => searchable.includes(term));
      };
      const candidates = [
        ...availableProducts.filter(matchesTerms),
        ...featuredProducts,
        ...availableProducts
      ];
      const selectedProducts: Product[] = [];

      for (const product of candidates) {
        const reservedProduct = reserveProduct(product);
        if (!reservedProduct) continue;
        selectedProducts.push(reservedProduct);
        if (selectedProducts.length === count) break;
      }

      return selectedProducts;
    };

    return [
      {
        eyebrow: 'Explore E-Malla',
        title: 'Everything you need, in one place.',
        description: 'Useful finds from verified sellers across Rwanda.',
        href: '/shop',
        cta: 'Explore the marketplace',
        products: pickMixedProducts(),
        theme: 'bg-[#111827] text-white',
        dark: true
      },
      {
        eyebrow: 'Work smarter',
        title: 'Tech that keeps you moving.',
        description: 'Devices and accessories for work, study and play.',
        href: '/shop?search=tech accessories',
        cta: 'Shop tech',
        product: pickProductByTerms(['laptop', 'router', 'hub', 'usb', 'hp', 'tp-link'], 1),
        theme: 'bg-[#cfe8ff] text-slate-950'
      },
      {
        eyebrow: 'Everyday essentials',
        title: 'Home, made a little easier.',
        description: 'Practical products selected for everyday living.',
        href: '/shop?search=home appliances',
        cta: 'Discover home',
        product: pickProductByTerms(['home', 'kitchen', 'appliance', 'clean', 'furniture'], 2),
        theme: 'bg-[#ffd080] text-slate-950'
      },
      {
        eyebrow: 'Fresh on E-Malla',
        title: 'New and trending right now.',
        description: 'Recently added products worth a closer look.',
        href: '/shop?sort=newest',
        cta: 'See what is new',
        product: reserveProduct(newArrivalProducts.find((product) => !reservedProductIds.has(product.id))) || pickProductByTerms(['watch', 'phone', 'fashion', 'beauty'], 3),
        theme: 'bg-[#d8f1e4] text-slate-950'
      },
      {
        eyebrow: 'For growing teams',
        title: 'Tools that mean business.',
        description: 'Reliable equipment for shops, offices and teams.',
        href: '/shop?search=business office',
        cta: 'Equip your business',
        product: pickProductByTerms(['printer', 'money', 'counter', 'business', 'machine', 'cash'], 4),
        theme: 'bg-[#ffd7dc] text-slate-950'
      },
      {
        eyebrow: 'Christmas gifting',
        title: 'Joyful gifts for everyone on your list.',
        description: 'Celebrate the season with useful gifts they will love.',
        href: '/shop?search=Christmas gifts',
        cta: 'Shop Christmas gifts',
        products: pickProductsByTerms(['gift', 'toy', 'watch', 'phone', 'beauty', 'fashion'], 4),
        theme: 'bg-[#e8174f] text-white',
        dark: true
      },
      {
        eyebrow: 'Style edit',
        title: 'Fresh looks for every day.',
        description: 'Fashion finds selected for comfort, confidence and style.',
        href: '/shop?search=fashion clothing shoes',
        cta: 'Explore fashion',
        product: pickProductByTerms(['fashion', 'shirt', 'dress', 'shoe', 'bag', 'clothing'], 5),
        theme: 'bg-[#e9ddff] text-slate-950'
      },
      {
        eyebrow: 'Beauty and care',
        title: 'Everyday care, beautifully chosen.',
        description: 'Personal care and beauty essentials for your routine.',
        href: '/shop?search=beauty personal care',
        cta: 'Shop beauty',
        product: pickProductByTerms(['beauty', 'skin', 'hair', 'perfume', 'care', 'cosmetic'], 6),
        theme: 'bg-[#ffc9b8] text-slate-950'
      },
      {
        eyebrow: 'Build with confidence',
        title: 'The right tools for the job.',
        description: 'Equipment and supplies for projects big and small.',
        href: '/shop?search=construction tools hardware',
        cta: 'Find tools and supplies',
        product: pickProductByTerms(['construction', 'tool', 'hardware', 'drill', 'building', 'power'], 7),
        theme: 'bg-[#c7e7dc] text-slate-950'
      }
    ];
  }, [featuredProducts, newArrivalProducts, products]);
  const homeCollectionPanels = useMemo<HomeCollectionPanel[]>(() => {
    const availableProducts = products.filter((product) => product.stock > 0 || product.pricingType === 'quote');
    const usedProductIds = new Set<string>();
    const normalize = (value = '') => value.trim().toLowerCase();
    const getCategoryName = (categoryId: string) => CATEGORIES.find((category) => category.id === categoryId)?.name || '';
    const productSearchText = (product: Product) => [
      product.name,
      product.category,
      product.subcategory,
      product.description,
      ...(product.tags || [])
    ].join(' ').toLowerCase();
    const findProductForCategory = (definition: CollectionCategoryDefinition) => {
      const categoryName = normalize(getCategoryName(definition.categoryId));
      return availableProducts.find((product) => {
        if (usedProductIds.has(product.id)) return false;
        const productCategory = normalize(product.category);
        const searchable = productSearchText(product);
        return productCategory === definition.categoryId
          || productCategory === categoryName
          || (categoryName && searchable.includes(categoryName))
          || definition.terms.some((term) => searchable.includes(term));
      });
    };
    const makeCategoryTile = (definition: CollectionCategoryDefinition): HomeCollectionTile => {
      const product = findProductForCategory(definition);
      if (product) usedProductIds.add(product.id);
      return {
        key: `${definition.categoryId}-${product?.id || 'category'}`,
        label: definition.label,
        meta: product?.name,
        href: product ? `/product/${product.id}` : `/shop?category=${definition.categoryId}`,
        image: product ? getProductPrimaryImage(product) : definition.fallbackImage,
        category: definition.categoryId,
        imageFit: product ? 'contain' : 'cover'
      };
    };

    const featuredTiles: HomeCollectionTile[] = featuredProducts
      .filter((product) => product.stock > 0 || product.pricingType === 'quote')
      .slice(0, 4)
      .map((product) => {
        usedProductIds.add(product.id);
        return {
          key: `featured-${product.id}`,
          label: product.name,
          meta: product.pricingType === 'quote' ? 'Price on request' : `RWF ${product.price.toLocaleString()}`,
          href: `/product/${product.id}`,
          image: getProductPrimaryImage(product),
          category: product.category,
          imageFit: 'contain'
        };
      });

    if (featuredTiles.length < 4) {
      for (const definition of HOME_COLLECTION_DEFINITIONS.flatMap((panel) => panel.categories)) {
        if (featuredTiles.length === 4) break;
        featuredTiles.push(makeCategoryTile(definition));
      }
    }

    return [
      {
        title: 'Featured for you',
        href: '/shop',
        tiles: featuredTiles
      },
      ...HOME_COLLECTION_DEFINITIONS.map((panel) => ({
        title: panel.title,
        href: panel.href,
        tiles: panel.categories.map(makeCategoryTile)
      }))
    ];
  }, [featuredProducts, products]);
  const scrollHeroPromotions = (direction: -1 | 1) => {
    heroTrackRef.current?.scrollBy({ left: direction * 380, behavior: 'smooth' });
  };

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="bg-[#f5efe4] py-5 sm:py-7 lg:py-8" aria-label="Marketplace highlights">
        <div className="relative mx-auto max-w-[1600px]">
          <div
            ref={heroTrackRef}
            className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 sm:gap-4 sm:px-6 lg:px-8"
            aria-label="Marketplace promotions"
          >
            {heroPromotions.map((promotion, index) => (
              <article
                key={promotion.title}
                className={`home-promo-card relative flex min-h-[470px] min-w-[86vw] snap-start flex-col overflow-hidden rounded-[28px] p-5 shadow-lg shadow-slate-900/10 sm:min-w-[350px] sm:max-w-[350px] sm:p-6 lg:min-h-[500px] ${index === 0 ? 'lg:min-w-[400px] lg:max-w-[400px]' : 'lg:min-w-[350px] lg:max-w-[350px]'} ${promotion.theme}`}
                style={{ animationDelay: `${index * 70}ms` }}
              >
                <div className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-white/20 blur-2xl" />
                <div className="relative z-10">
                  <p className={`text-[10px] font-black uppercase tracking-[0.24em] ${promotion.dark ? 'text-orange-200' : 'text-slate-600'}`}>
                    {promotion.eyebrow}
                  </p>
                  <h2 className="mt-3 max-w-[300px] text-[2rem] font-black leading-[0.98] tracking-[-0.04em] sm:text-[2.25rem]">
                    {promotion.title}
                  </h2>
                  <p className={`mt-3 max-w-[290px] text-sm font-semibold leading-6 ${promotion.dark ? 'text-white/80' : 'text-slate-700'}`}>
                    {promotion.description}
                  </p>
                </div>

                {promotion.products?.length ? (
                  <div className="relative z-10 mt-6 grid flex-1 grid-cols-2 gap-2">
                    {promotion.products.map((product) => (
                      <Link
                        key={product.id}
                        to={`/product/${product.id}`}
                        className="group min-h-[120px] overflow-hidden rounded-[18px] bg-white shadow-sm ring-1 ring-black/5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300"
                        aria-label={`View ${product.name}`}
                      >
                        <img
                          src={getProductPrimaryImage(product)}
                          alt={product.name}
                          onError={(event) => handleProductImageError(event, product.category)}
                          loading={index === 0 ? 'eager' : 'lazy'}
                          decoding="async"
                          className="h-full w-full object-contain p-2 transition-transform duration-500 group-hover:scale-105"
                        />
                      </Link>
                    ))}
                  </div>
                ) : promotion.product ? (
                  <Link
                    to={`/product/${promotion.product.id}`}
                    className="group relative z-10 mt-6 flex flex-1 flex-col overflow-hidden rounded-[24px] bg-white shadow-sm ring-1 ring-black/5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300"
                    aria-label={`View ${promotion.product.name}`}
                  >
                    <div className="min-h-0 flex-1 overflow-hidden">
                      <img
                        src={getProductPrimaryImage(promotion.product)}
                        alt={promotion.product.name}
                        onError={(event) => handleProductImageError(event, promotion.product?.category)}
                        loading={index < 2 ? 'eager' : 'lazy'}
                        decoding="async"
                        className="h-full w-full object-contain p-4 transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="border-t border-slate-100 px-4 py-3 text-slate-950">
                      <p className="line-clamp-1 text-sm font-black">{promotion.product.name}</p>
                      <p className="mt-1 text-xs font-black text-orange-600">
                        {promotion.product.pricingType === 'quote' ? 'Price on request' : `RWF ${promotion.product.price.toLocaleString()}`}
                      </p>
                    </div>
                  </Link>
                ) : (
                  <div className="relative z-10 mt-6 flex flex-1 items-center justify-center rounded-[24px] bg-white/70 text-orange-600">
                    <Store size={88} strokeWidth={1.4} />
                  </div>
                )}

                <Link
                  to={promotion.href}
                  className={`relative z-10 mt-5 inline-flex items-center text-sm font-black transition hover:gap-3 focus-visible:outline-none focus-visible:underline ${promotion.dark ? 'text-orange-200' : 'text-slate-950'}`}
                >
                  {promotion.cta}
                  <ArrowRight size={17} className="ml-2" />
                </Link>
              </article>
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollHeroPromotions(-1)}
            className="absolute left-2 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-900 shadow-xl backdrop-blur transition hover:scale-105 hover:border-orange-300 hover:text-orange-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-200 sm:inline-flex lg:left-3"
            aria-label="Previous promotions"
          >
            <ChevronLeft size={22} />
          </button>
          <button
            type="button"
            onClick={() => scrollHeroPromotions(1)}
            className="absolute right-2 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-slate-950/95 text-white shadow-xl backdrop-blur transition hover:scale-105 hover:bg-orange-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-200 sm:inline-flex lg:right-3"
            aria-label="Next promotions"
          >
            <ChevronRight size={22} />
          </button>

          <p className="px-4 pt-1 text-xs font-bold text-slate-500 sm:hidden">Swipe to explore more</p>
        </div>
      </section>

      {/* Trust Features */}
      <section className="py-12 bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
          {[
            { icon: <Truck className="text-orange-500" />, title: t.home.trust1Title, desc: t.home.trust1Desc },
            { icon: <ShieldCheck className="text-orange-500" />, title: t.home.trust2Title, desc: t.home.trust2Desc },
            { icon: <Zap className="text-orange-500" />, title: t.home.trust3Title, desc: t.home.trust3Desc },
            { icon: <ShoppingBag className="text-orange-500" />, title: t.home.trust4Title, desc: t.home.trust4Desc },
          ].map((item, idx) => (
            <div key={idx} className="flex items-center space-x-4">
              <div className="p-3 bg-orange-50 rounded-full">{item.icon}</div>
              <div>
                <h4 className="font-bold text-gray-900">{item.title}</h4>
                <p className="text-xs text-gray-500">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Curated Collections */}
      <section className="bg-[#f8f6f1] py-12" aria-label="Curated marketplace collections">
        <div className="no-scrollbar mx-auto flex max-w-[1600px] snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:px-6 lg:px-8">
          {homeCollectionPanels.map((panel) => (
            <article
              key={panel.title}
              className="min-w-[88vw] snap-start rounded-[26px] border border-slate-200 bg-white p-4 shadow-sm sm:min-w-[360px] sm:max-w-[360px] xl:min-w-0 xl:max-w-none xl:flex-1"
            >
              <div className="mb-4 flex items-center justify-between gap-4">
                <h2 className="text-xl font-black tracking-tight text-slate-950">{panel.title}</h2>
                <Link
                  to={panel.href}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-slate-900 transition hover:bg-orange-50 hover:text-orange-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-200"
                  aria-label={`View all ${panel.title}`}
                >
                  <ChevronRight size={22} />
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-x-3 gap-y-5">
                {panel.tiles.map((tile) => (
                  <Link
                    key={tile.key}
                    to={tile.href}
                    className="group min-w-0 focus-visible:outline-none"
                  >
                    <div className="aspect-[1.08/1] overflow-hidden rounded-[18px] bg-slate-100 ring-1 ring-slate-900/5 transition group-hover:ring-orange-300 group-focus-visible:ring-4 group-focus-visible:ring-orange-300">
                      <img
                        src={tile.image}
                        alt={tile.label}
                        onError={(event) => handleProductImageError(event, tile.category)}
                        loading="lazy"
                        decoding="async"
                        className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${tile.imageFit === 'contain' ? 'object-contain p-2' : 'object-cover'}`}
                      />
                    </div>
                    <p className="mt-2 line-clamp-1 text-sm font-black text-slate-900">{tile.label}</p>
                    {tile.meta && <p className="mt-0.5 line-clamp-1 text-[11px] font-semibold text-slate-500">{tile.meta}</p>}
                  </Link>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Product Spotlight */}
      <section className="bg-[#f8f6f1] px-4 pb-12 sm:px-6 lg:px-8" aria-labelledby="lenovo-spotlight-title">
        <div className="relative mx-auto min-h-[250px] max-w-[1536px] overflow-hidden rounded-[30px] border border-blue-900/10 bg-[linear-gradient(105deg,#dce8ff_0%,#eef3ff_48%,#f7e7f6_100%)] shadow-lg shadow-blue-950/10">
          <div className="pointer-events-none absolute -left-20 -top-28 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />
          <div className="pointer-events-none absolute right-[28%] top-1/2 h-52 w-52 -translate-y-1/2 rounded-full bg-fuchsia-400/15 blur-3xl" />

          <div className="relative z-10 grid min-h-[250px] items-center gap-6 px-6 py-7 sm:px-9 md:grid-cols-[1.05fr_0.95fr] md:py-0 lg:px-12">
            <div className="max-w-2xl py-2">
              <p className="text-[10px] font-black uppercase tracking-[0.28em] text-blue-700">Lenovo Idea Tab 11&quot;</p>
              <h2 id="lenovo-spotlight-title" className="mt-2 text-3xl font-black leading-[0.98] tracking-[-0.04em] text-slate-950 sm:text-4xl">
                Work, create and unwind anywhere.
              </h2>
              <p className="mt-3 max-w-xl text-sm font-semibold leading-6 text-slate-600">
                Brilliant 2.5K display, folio keyboard and pen in one versatile Android tablet.
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {['90Hz display', '8GB RAM', '256GB storage', 'Keyboard + pen'].map((specification) => (
                  <span key={specification} className="rounded-full border border-white/70 bg-white/65 px-3 py-1.5 text-[10px] font-black uppercase tracking-wide text-slate-700 backdrop-blur">
                    {specification}
                  </span>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-4">
                <Link
                  to={lenovoIdeaTabProduct ? `/product/${lenovoIdeaTabProduct.id}` : '/shop?search=Lenovo%20Idea%20Tab'}
                  className="group inline-flex items-center rounded-xl bg-slate-950 px-5 py-3 text-sm font-black text-white shadow-lg shadow-slate-950/15 transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-300"
                >
                  Explore the Idea Tab
                  <ArrowRight size={16} className="ml-2 transition-transform group-hover:translate-x-1" />
                </Link>
                {lenovoIdeaTabProduct && (
                  <span className="text-sm font-black text-blue-800">
                    {lenovoIdeaTabProduct.pricingType === 'quote' ? 'Price on request' : `RWF ${lenovoIdeaTabProduct.price.toLocaleString()}`}
                  </span>
                )}
              </div>
            </div>

            <Link
              to={lenovoIdeaTabProduct ? `/product/${lenovoIdeaTabProduct.id}` : '/shop?search=Lenovo%20Idea%20Tab'}
              className="group relative flex h-[230px] items-center justify-center overflow-hidden focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-blue-300 md:h-[250px]"
              aria-label="Explore Lenovo Idea Tab 11 inch"
            >
              <div className="absolute bottom-4 h-8 w-[76%] rounded-full bg-blue-950/20 blur-xl" />
              <img
                src="/promotions/lenovo-idea-tab-11.png"
                alt="Lenovo Idea Tab 11 inch with folio keyboard and pen"
                onError={(event) => handleProductImageError(event, '9')}
                loading="lazy"
                decoding="async"
                className="relative z-10 h-full w-full object-contain transition-transform duration-700 group-hover:scale-[1.04]"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* Product Discovery Panels */}
      <section className="bg-[#f8f6f1] pb-14" aria-label="Explore popular product collections">
        <div className="no-scrollbar mx-auto flex max-w-[1600px] snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:px-6 lg:px-8">
          {PRODUCT_SHOWCASE_PANELS.map((panel) => (
            <article
              key={panel.title}
              className="min-w-[88vw] snap-start rounded-[26px] border border-slate-200 bg-white p-4 shadow-sm sm:min-w-[390px] sm:max-w-[390px] xl:min-w-0 xl:max-w-none xl:flex-1"
            >
              <h2 className="mb-4 text-xl font-black tracking-tight text-slate-950 sm:text-2xl">{panel.title}</h2>

              <div className="grid grid-cols-2 gap-3">
                {panel.products.map((product) => (
                  <Link
                    key={product.image}
                    to={getShowcaseHref(product, products)}
                    className="group min-w-0 focus-visible:outline-none"
                  >
                    <div className={`relative aspect-square overflow-hidden rounded-[18px] ring-1 ring-slate-900/5 transition group-hover:ring-orange-300 group-focus-visible:ring-4 group-focus-visible:ring-orange-300 ${product.surface}`}>
                      <div className="pointer-events-none absolute inset-x-[18%] bottom-2 h-5 rounded-full bg-slate-950/15 blur-lg" />
                      <img
                        src={product.image}
                        alt=""
                        onError={(event) => handleProductImageError(event, product.categoryId)}
                        loading="lazy"
                        decoding="async"
                        className="relative z-10 h-full w-full object-contain p-3 transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <p className="mt-2 line-clamp-1 text-sm font-black text-slate-900">{product.label}</p>
                  </Link>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Computers Spotlight */}
      <section className="bg-[#f8f6f1] px-4 pb-12 sm:px-6 lg:px-8" aria-labelledby="hp-spotlight-title">
        <Link
          to="/shop?category=8"
          aria-labelledby="hp-spotlight-title hp-spotlight-cta"
          className="group relative isolate mx-auto grid max-w-[1536px] items-center gap-4 overflow-hidden rounded-[30px] border border-slate-700 bg-[#101827] px-6 pb-6 pt-8 text-white shadow-lg shadow-slate-900/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-400 focus-visible:ring-offset-4 sm:px-9 md:min-h-[250px] md:grid-cols-[0.9fr_1.1fr] md:gap-8 md:py-4 lg:px-12"
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_65%,#293d67_0%,transparent_55%),linear-gradient(110deg,#101827,#152238)]" />

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-sky-200">Computers &amp; Accessories</p>
            <h2 id="hp-spotlight-title" className="mt-2 text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              HP OmniBook X Flip
            </h2>
            <p className="mt-1.5 text-sm font-semibold tracking-wide text-slate-300">14-FM0013DX</p>
            <span id="hp-spotlight-cta" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-black text-slate-950 transition-colors group-hover:bg-orange-200">
              Shop computers <ArrowRight size={16} aria-hidden="true" />
            </span>
          </div>

          <img
            src="/promotions/hp-omnibook-x-flip.png"
            alt=""
            width={864}
            height={576}
            loading="lazy"
            decoding="async"
            onError={(event) => handleProductImageError(event, '8')}
            className="mx-auto h-[clamp(10rem,44vw,14rem)] w-full object-contain motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.03] md:h-[224px] lg:h-[236px]"
          />
        </Link>
      </section>

      {availableBudgetTiles.length > 0 && (
        <section className="bg-[#f8f6f1] px-4 pb-12 sm:px-6 lg:px-8" aria-labelledby="shop-by-budget-title">
          <div className="mx-auto max-w-[1536px]">
            <h2 id="shop-by-budget-title" className="mb-4 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">
              Shop by Budget
            </h2>
            <div className="grid gap-3 sm:grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] sm:gap-4">
              {availableBudgetTiles.map(({ id, label, surface }) => (
                <Link
                  key={id}
                  to={`/shop?price=${id}`}
                  className={`group flex min-h-[76px] items-center justify-between gap-3 rounded-2xl border border-slate-900/10 px-5 py-4 text-base font-black text-slate-950 transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300 sm:px-6 sm:text-lg ${surface}`}
                >
                  <span>{label}</span>
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/80" aria-hidden="true">
                    <ArrowRight size={17} className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-16 max-w-7xl mx-auto px-4">
        <div className="bg-yellow-400 rounded-[40px] p-10 md:p-14 relative overflow-hidden flex flex-col md:flex-row items-center justify-between shadow-2xl shadow-yellow-100">
          <div className="absolute inset-0 imigongo-bg opacity-10"></div>
          <div className="relative z-10 max-w-xl text-center md:text-left">
            <p className="text-xl text-gray-800 mb-8 font-medium opacity-80">
              {t.home.ctaDescription}
            </p>
            <Link to="/become-seller" className="bg-black text-white px-10 py-5 rounded-2xl font-black text-lg hover:bg-gray-800 transition-all shadow-2xl shadow-black/20 inline-block active:scale-95">
              {t.home.ctaButton}
            </Link>
          </div>
          <div className="mt-10 md:mt-0 md:w-1/3 flex justify-center">
             <div className="w-64 h-64 bg-black/10 rounded-full flex items-center justify-center p-8 backdrop-blur-sm border border-black/5">
                <Store size={120} className="text-black" />
             </div>
          </div>
        </div>
      </section>

      {/* Popular Brands */}
      <section className="trusted-brands-section" aria-labelledby="trusted-brands-title">
        <div className="max-w-7xl mx-auto px-4">
          <div className="mb-7">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.28em] text-orange-500 mb-2">Popular brands</p>
              <h2 id="trusted-brands-title" className="text-2xl md:text-3xl font-black text-gray-900">Explore brands shoppers know</h2>
            </div>
          </div>
        </div>

        <div className="trusted-brands-marquee" aria-label="Browse products by brand">
          <div className="trusted-brands-track">
            {[...TRUSTED_BRANDS, ...TRUSTED_BRANDS].map((brand, index) => (
              <Link
                key={`${brand.name}-${index}`}
                to={`/shop?search=${encodeURIComponent(brand.name)}`}
                className="trusted-brand-card"
                aria-label={`Shop ${brand.name} products`}
                aria-hidden={index >= TRUSTED_BRANDS.length}
                tabIndex={index >= TRUSTED_BRANDS.length ? -1 : 0}
              >
                <img
                  src={brand.logo}
                  alt={brand.name}
                  loading="lazy"
                  decoding="async"
                  className={`trusted-brand-logo${brand.wordmark ? ' trusted-brand-logo--wordmark' : ''}`}
                />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
