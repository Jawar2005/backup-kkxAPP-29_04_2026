import { CartItemEnhanced } from '../types/index';

export const FREE_DELIVERY_THRESHOLD = 200;
export const DELIVERY_FEE = 40;
export const HANDLING_CHARGE = 5;

export type CategoryMeta = {
  id: string;
  label: string;
  shortLabel: string;
  icon: string;
  keywords: string[];
  heroTitle: string;
  heroSubtitle: string;
  heroAccent: string;
  heroTint: string;
};

export type CatalogProduct = {
  id: number;
  name: string;
  weight: string;
  price: number;
  oldPrice?: number;
  category: string;
  image: string;
  deliveryTime: string;
  description: string;
  stockLimit: number;
  tags: string[];
  rating: number;
  unitLabel: string;
  variants?: Array<{ size: string; price: number }>;
};

export const FEATURED_SEARCHES = [
  'summer fruits',
  'fresh mangoes',
  'salad leaves',
  'coconut water',
];

export const HOME_NAV_ITEMS = [
  { id: 'all', label: 'All Products', shortLabel: 'All', icon: 'grid' },
  { id: 'fresh-vegetables', label: 'Fresh Vegetables', shortLabel: 'Veggies', icon: 'shopping-bag' },
  { id: 'fresh-fruits', label: 'Fresh Fruits', shortLabel: 'Fruits', icon: 'sun' },
  { id: 'organics', label: 'Organics', shortLabel: 'Organic', icon: 'shield' },
  { id: 'exotics-premium', label: 'Exotics & Premium', shortLabel: 'Premium', icon: 'star' },
  { id: 'mangoes-melons', label: 'Mangoes & Melons', shortLabel: 'Mangoes', icon: 'droplet' },
  { id: 'leafy-herbs', label: 'Leafy & Herbs', shortLabel: 'Leafy', icon: 'feather' },
  { id: 'new-launches', label: 'New Launches', shortLabel: 'New', icon: 'zap' },
  { id: 'cuts-sprouts', label: 'Cuts & Sprouts', shortLabel: 'Cuts', icon: 'scissors' },
  { id: 'flowers-leaves', label: 'Flowers & Leaves', shortLabel: 'Flowers', icon: 'git-branch' },
];

export const CATEGORY_META: CategoryMeta[] = [
  {
    id: 'all',
    label: 'All',
    shortLabel: 'All',
    icon: 'grid',
    keywords: ['all'],
    heroTitle: 'Summer special',
    heroSubtitle: 'Best deals on everyday essentials',
    heroAccent: '#FFE45C',
    heroTint: '#FFF9DB',
  },
  {
    id: 'fresh-vegetables',
    label: 'Fresh Vegetables',
    shortLabel: 'Vegetables',
    icon: 'shopping-bag',
    keywords: ['vegetable', 'veggie', 'tomato', 'onion', 'potato', 'carrot', 'capsicum'],
    heroTitle: 'Fresh picks',
    heroSubtitle: 'Crisp vegetables stocked every morning',
    heroAccent: '#5BC46B',
    heroTint: '#ECFDF3',
  },
  {
    id: 'new-launches',
    label: 'New Launches',
    shortLabel: 'New',
    icon: 'star',
    keywords: ['launch', 'new'],
    heroTitle: 'New today',
    heroSubtitle: 'Fresh arrivals from local partners',
    heroAccent: '#F97316',
    heroTint: '#FFF7ED',
  },
  {
    id: 'fresh-fruits',
    label: 'Fresh Fruits',
    shortLabel: 'Fruits',
    icon: 'sun',
    keywords: ['fruit', 'banana', 'apple', 'orange', 'grape', 'papaya', 'guava', 'coconut'],
    heroTitle: 'Summer special',
    heroSubtitle: 'Sweet fruits curated for quick delivery',
    heroAccent: '#FF8A65',
    heroTint: '#FFF1EB',
  },
  {
    id: 'exotics-premium',
    label: 'Exotics & Premium',
    shortLabel: 'Exotics',
    icon: 'award',
    keywords: ['premium', 'exotic', 'imported', 'dragon', 'blueberry', 'kiwi', 'avocado'],
    heroTitle: 'Premium basket',
    heroSubtitle: 'Imported produce and specialty favourites',
    heroAccent: '#8B5CF6',
    heroTint: '#F5F3FF',
  },
  {
    id: 'mangoes-melons',
    label: 'Mangoes & Melons',
    shortLabel: 'Mangoes',
    icon: 'droplet',
    keywords: ['mango', 'melon', 'muskmelon'],
    heroTitle: 'Peak season',
    heroSubtitle: 'Handpicked mangoes and chilled melons',
    heroAccent: '#F59E0B',
    heroTint: '#FFFBEB',
  },
  {
    id: 'organics',
    label: 'Organics',
    shortLabel: 'Organics',
    icon: 'shield',
    keywords: ['organic'],
    heroTitle: 'Clean label',
    heroSubtitle: 'Trusted organic produce for healthier meals',
    heroAccent: '#16A34A',
    heroTint: '#F0FDF4',
  },
  {
    id: 'leafy-herbs',
    label: 'Leafy, Herbs & More',
    shortLabel: 'Leafy',
    icon: 'feather',
    keywords: ['leaf', 'spinach', 'lettuce', 'coriander', 'mint', 'fenugreek', 'rosemary', 'herb'],
    heroTitle: 'Greens ready',
    heroSubtitle: 'Leafy essentials delivered in minutes',
    heroAccent: '#10B981',
    heroTint: '#ECFDF5',
  },
  {
    id: 'flowers-leaves',
    label: 'Flowers & Leaves',
    shortLabel: 'Flowers',
    icon: 'git-branch',
    keywords: ['flower', 'leaf'],
    heroTitle: 'Fresh leaves',
    heroSubtitle: 'Fragrant picks for cooking and gifting',
    heroAccent: '#EC4899',
    heroTint: '#FDF2F8',
  },
  {
    id: 'bouquets-plants',
    label: 'Bouquets & Plants',
    shortLabel: 'Plants',
    icon: 'gift',
    keywords: ['bouquet', 'plant'],
    heroTitle: 'Gift-worthy',
    heroSubtitle: 'Thoughtful green picks for every occasion',
    heroAccent: '#0EA5E9',
    heroTint: '#EFF6FF',
  },
  {
    id: 'cuts-sprouts',
    label: 'Cuts & Sprouts',
    shortLabel: 'Cuts',
    icon: 'scissors',
    keywords: ['cut', 'sprout'],
    heroTitle: 'Ready to cook',
    heroSubtitle: 'Prepped vegetables and sprouts for busy days',
    heroAccent: '#14B8A6',
    heroTint: '#F0FDFA',
  },
];

const CATEGORY_ALIASES: Record<string, string> = {
  veggies: 'fresh-vegetables',
  vegetables: 'fresh-vegetables',
  fruits: 'fresh-fruits',
  fresh: 'fresh-fruits',
  daily: 'new-launches',
};

const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80';

const toSafeNumber = (value: unknown, fallback = 0) => {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
};

const normalizeText = (value: unknown) => String(value ?? '').trim().toLowerCase();

export const formatCurrency = (amount: number) => `\u20B9${Math.max(0, Math.round(amount))}`;

export const formatDateLabel = (isoDate: string) =>
  new Date(isoDate).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

export const formatTimeLabel = (isoDate: string) =>
  new Date(isoDate).toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  });

export const getCartItemKey = (productId: number, selectedSize?: string | null) =>
  selectedSize ? `${productId}_${selectedSize}` : String(productId);

export const getCategoryMeta = (categoryId?: string | null) =>
  CATEGORY_META.find(category => category.id === categoryId) ?? CATEGORY_META[0];

export const inferCategoryId = (product: any) => {
  const rawCategory = normalizeText(product?.category || product?.category_name || product?.type);
  if (CATEGORY_ALIASES[rawCategory]) {
    return CATEGORY_ALIASES[rawCategory];
  }

  if (CATEGORY_META.some(category => category.id === rawCategory)) {
    return rawCategory;
  }

  const haystack = normalizeText(
    [product?.name, product?.description, product?.weight, product?.tags?.join(' ')].join(' ')
  );

  if (/(mango|melon)/.test(haystack)) {
    return 'mangoes-melons';
  }
  if (/(dragon|imported|premium|kiwi|blueberry|avocado|longan|lychee)/.test(haystack)) {
    return 'exotics-premium';
  }
  if (/(organic)/.test(haystack)) {
    return 'organics';
  }
  if (/(leaf|lettuce|spinach|mint|coriander|herb|fenugreek|rosemary)/.test(haystack)) {
    return 'leafy-herbs';
  }
  if (/(flower|bouquet|plant)/.test(haystack)) {
    return 'flowers-leaves';
  }
  if (/(sprout|cut)/.test(haystack)) {
    return 'cuts-sprouts';
  }
  if (/(banana|apple|orange|grape|papaya|guava|pomegranate|fruit|coconut)/.test(haystack)) {
    return 'fresh-fruits';
  }
  return 'fresh-vegetables';
};

const buildVariants = (weight: string, price: number, variants?: any[]) => {
  if (Array.isArray(variants) && variants.length > 0) {
    return variants.map(variant => ({
      size: String(variant.size ?? variant.weight ?? weight),
      price: toSafeNumber(variant.price, price),
    }));
  }
  return [
    { size: weight, price },
    {
      size: weight.includes('kg') ? '2 kg pack' : 'Family pack',
      price: Math.max(price + Math.round(price * 0.28), price + 12),
    },
  ];
};

export const normalizeProducts = (products: any[]): CatalogProduct[] => {
  return (Array.isArray(products) ? products : []).map((product, index) => {
    const price = Math.max(1, toSafeNumber(product?.price ?? product?.unitPrice, 49));
    const category = inferCategoryId(product);
    const weight = String(product?.weight ?? product?.size ?? '1 pack').trim();
    const name = String(product?.name ?? `Fresh item ${index + 1}`).trim();
    const oldPrice = Math.max(
      price + 4,
      toSafeNumber(product?.oldPrice, Math.round(price * 1.18))
    );

    return {
      id: toSafeNumber(product?.id, index + 1),
      name,
      weight,
      price,
      oldPrice,
      category,
      image: String(product?.image ?? DEFAULT_IMAGE),
      deliveryTime: String(product?.deliveryTime ?? product?.eta ?? '12 mins'),
      description:
        String(product?.description ?? '').trim() ||
        `${name} sourced fresh and packed carefully for fast doorstep delivery.`,
      stockLimit: Math.max(1, toSafeNumber(product?.stockLimit, 12)),
      tags: Array.isArray(product?.tags)
        ? product.tags
        : [getCategoryMeta(category).shortLabel, 'Fast delivery'],
      rating: Math.max(4.1, toSafeNumber(product?.rating, 4.6)),
      unitLabel: String(product?.unitLabel ?? '1 pc'),
      variants: buildVariants(weight, price, product?.variants),
    };
  });
};

const uniqueProducts = (products: CatalogProduct[]) => {
  const seen = new Set<number>();
  return products.filter(product => {
    if (seen.has(product.id)) {
      return false;
    }
    seen.add(product.id);
    return true;
  });
};

export const filterProductsByQuery = (products: CatalogProduct[], query: string) => {
  if (!query.trim()) {
    return products;
  }
  const needle = query.trim().toLowerCase();
  return products.filter(product =>
    [product.name, product.weight, product.description, product.category, product.tags.join(' ')]
      .join(' ')
      .toLowerCase()
      .includes(needle)
  );
};

const pickProducts = (products: CatalogProduct[], preferredCategories: string[], limit: number) => {
  const preferred = products.filter(product => preferredCategories.includes(product.category));
  const remaining = products.filter(product => !preferredCategories.includes(product.category));
  return uniqueProducts([...preferred, ...remaining]).slice(0, limit);
};

export const getHomeSections = (products: CatalogProduct[]) => {
  const freshest = pickProducts(products, ['fresh-fruits', 'fresh-vegetables', 'leafy-herbs'], 8);
  const exotics = pickProducts(products, ['exotics-premium', 'mangoes-melons', 'organics'], 8);
  const trending = uniqueProducts(
    [...products].sort((left, right) => {
      const leftDiscount = (left.oldPrice ?? left.price) - left.price;
      const rightDiscount = (right.oldPrice ?? right.price) - right.price;
      return rightDiscount - leftDiscount;
    })
  ).slice(0, 8);

  return [
    { id: 'freshest', title: "Season's Freshest Picks", items: freshest },
    { id: 'exotics', title: 'Lowest Prices on Exotics', items: exotics },
    { id: 'trending', title: 'Trending Near You', items: trending },
  ];
};

export const getProductsForCategory = (products: CatalogProduct[], categoryId: string) => {
  if (!categoryId || categoryId === 'all') {
    return products;
  }
  return products.filter(product => product.category === categoryId);
};

export const getBestPriceFloor = (basePrice: number) =>
  Math.max(1, Math.min(basePrice - 1, Math.round(basePrice * 0.84)));

export const getOrderPricing = (
  subtotal: number,
  discount: number,
  savings = 0
) => {
  const sanitizedSubtotal = Math.max(0, subtotal);
  const sanitizedDiscount = Math.max(0, Math.min(discount, sanitizedSubtotal));
  const discountedSubtotal = Math.max(0, sanitizedSubtotal - sanitizedDiscount);
  const deliveryFee = discountedSubtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const total = discountedSubtotal + deliveryFee + HANDLING_CHARGE;

  return {
    subtotal: sanitizedSubtotal,
    discount: sanitizedDiscount,
    deliveryFee,
    handlingCharge: HANDLING_CHARGE,
    total,
    savings,
  };
};

export const getTotalOriginalPrice = (items: CartItemEnhanced[]) =>
  items.reduce((sum, item) => sum + (item.oldPrice ?? item.baseUnitPrice ?? item.unitPrice) * item.quantity, 0);
