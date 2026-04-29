import { Dimensions } from 'react-native';
import { CATEGORY_META } from './utils/shopHelpers';

export const PRIMARY_COLOR = '#22C55E';
export const SECONDARY_COLOR = '#ECFDF5';
export const TEXT_COLOR = '#1F2937';
export const GRAY_COLOR = '#6B7280';
export const BORDER_COLOR = '#E5E7EB';
export const SUCCESS_COLOR = '#16A34A';
export const SURFACE_COLOR = '#F0FDF4';
export const CARD_COLOR = '#FFFFFF';

// New color tokens
export const ACCENT_COLOR = '#16A34A';
export const WARNING_COLOR = '#F59E0B';
export const BACKGROUND_COLOR = '#F8FAFC';
export const SKELETON_COLOR = '#E2E8F0';
export const ERROR_COLOR = '#E11D48';

export const { width, height } = Dimensions.get('window');
const BASE_URL = 'http://10.184.242.158:8000';

let PRODUCTS: any[] = [];

const MOCK_PRODUCTS = [
  // === Fresh Fruits ===
  {
    id: 1,
    name: 'Mango Sindhura',
    weight: '2 pcs',
    price: 72,
    oldPrice: 83,
    category: 'mangoes-melons',
    image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 2,
    name: 'Grapes Green Sonaka',
    weight: '1 pack (250 g)',
    price: 46,
    oldPrice: 53,
    category: 'fresh-fruits',
    image: 'https://images.unsplash.com/photo-1537640538966-79f369143f8f?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 3,
    name: 'Baby Orange',
    weight: '1 pack (3 pcs)',
    price: 62,
    oldPrice: 69,
    category: 'fresh-fruits',
    image: 'https://images.unsplash.com/photo-1547514701-42782101795e?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 4,
    name: 'Fenugreek Leaves',
    weight: '250 g',
    price: 34,
    oldPrice: 38,
    category: 'leafy-herbs',
    image: 'https://images.unsplash.com/photo-1603048719539-9ecb4f83a0f4?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 5,
    name: 'Muskmelon Striped',
    weight: '1 piece',
    price: 47,
    oldPrice: 54,
    category: 'mangoes-melons',
    image: 'https://images.unsplash.com/photo-1571575173700-afb9492e6a50?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 6,
    name: 'Banana Robusta',
    weight: '4 pcs',
    price: 30,
    oldPrice: 34,
    category: 'fresh-fruits',
    image: 'https://images.unsplash.com/photo-1571771896328-7963057c1502?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 7,
    name: 'Papaya Cut',
    weight: '1 pack (200 g)',
    price: 63,
    oldPrice: 73,
    category: 'fresh-fruits',
    image: 'https://images.unsplash.com/photo-1517282009859-f000ec3b26fe?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 8,
    name: 'Guava Thai',
    weight: '1 pack',
    price: 64,
    oldPrice: 72,
    category: 'fresh-fruits',
    image: 'https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 9,
    name: 'Blueberry Imported',
    weight: '120 - 130 g',
    price: 321,
    oldPrice: 362,
    category: 'exotics-premium',
    image: 'https://images.unsplash.com/photo-1498557850523-fd3d118b962e?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 10,
    name: 'Pomegranate Premium',
    weight: '1 pc (180-220 g)',
    price: 105,
    oldPrice: 118,
    category: 'fresh-fruits',
    image: 'https://images.unsplash.com/photo-1541344999736-83eca272f6fc?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 11,
    name: 'Lettuce Green',
    weight: '100 g',
    price: 24,
    oldPrice: 27,
    category: 'leafy-herbs',
    image: 'https://images.unsplash.com/photo-1622206151226-18ca2c9ab4a1?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 12,
    name: 'Rosemary',
    weight: '10 g',
    price: 12,
    oldPrice: 14,
    category: 'leafy-herbs',
    image: 'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 13,
    name: 'Dragon Fruit Imported',
    weight: '1 pc',
    price: 93,
    oldPrice: 105,
    category: 'exotics-premium',
    image: 'https://images.unsplash.com/photo-1526318472351-c75fcf070305?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 14,
    name: 'Capsicum Red & Yellow',
    weight: '2 pcs',
    price: 90,
    oldPrice: 101,
    category: 'fresh-vegetables',
    image: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 15,
    name: 'Coconut',
    weight: '1 pc',
    price: 49,
    oldPrice: 57,
    category: 'fresh-fruits',
    image: 'https://images.unsplash.com/photo-1581375321224-79da6fd32f6c?auto=format&fit=crop&w=900&q=80',
  },
  // === Fresh Vegetables ===
  {
    id: 16,
    name: 'Tomato Local',
    weight: '500 g',
    price: 28,
    oldPrice: 35,
    category: 'fresh-vegetables',
    image: 'https://images.unsplash.com/photo-1546470427-0d4db154ceb8?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 17,
    name: 'Onion',
    weight: '1 kg',
    price: 38,
    oldPrice: 45,
    category: 'fresh-vegetables',
    image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 18,
    name: 'Potato',
    weight: '1 kg',
    price: 32,
    oldPrice: 40,
    category: 'fresh-vegetables',
    image: 'https://images.unsplash.com/photo-1518977676601-b53f82ber40?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 19,
    name: 'Green Beans',
    weight: '250 g',
    price: 22,
    oldPrice: 28,
    category: 'fresh-vegetables',
    image: 'https://images.unsplash.com/photo-1567375698348-5d9d5ae10c4a?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 20,
    name: 'Brinjal Purple',
    weight: '500 g',
    price: 26,
    oldPrice: 32,
    category: 'fresh-vegetables',
    image: 'https://images.unsplash.com/photo-1615484477778-ca3b77940c25?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 21,
    name: 'Carrot Ooty',
    weight: '500 g',
    price: 34,
    oldPrice: 42,
    category: 'fresh-vegetables',
    image: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 22,
    name: 'Cucumber',
    weight: '500 g',
    price: 18,
    oldPrice: 24,
    category: 'fresh-vegetables',
    image: 'https://images.unsplash.com/photo-1449300079323-02e4149f2d63?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 23,
    name: 'Bitter Gourd',
    weight: '250 g',
    price: 20,
    oldPrice: 26,
    category: 'fresh-vegetables',
    image: 'https://images.unsplash.com/photo-1586346378782-3bead57a2044?auto=format&fit=crop&w=900&q=80',
  },
  // === Exotics & Premium ===
  {
    id: 24,
    name: 'Avocado Imported',
    weight: '1 pc',
    price: 145,
    oldPrice: 175,
    category: 'exotics-premium',
    image: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 25,
    name: 'Kiwi Green',
    weight: '3 pcs',
    price: 110,
    oldPrice: 130,
    category: 'exotics-premium',
    image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 26,
    name: 'Strawberry Premium',
    weight: '200 g',
    price: 89,
    oldPrice: 110,
    category: 'exotics-premium',
    image: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=900&q=80',
  },
  // === Leafy & Herbs ===
  {
    id: 27,
    name: 'Spinach Fresh',
    weight: '250 g',
    price: 18,
    oldPrice: 22,
    category: 'leafy-herbs',
    image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 28,
    name: 'Coriander Leaves',
    weight: '100 g',
    price: 10,
    oldPrice: 14,
    category: 'leafy-herbs',
    image: 'https://images.unsplash.com/photo-1592733362115-0034713e5765?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 29,
    name: 'Mint Leaves',
    weight: '100 g',
    price: 12,
    oldPrice: 16,
    category: 'leafy-herbs',
    image: 'https://images.unsplash.com/photo-1628556270448-4d4e4148e1b1?auto=format&fit=crop&w=900&q=80',
  },
  // === Organics ===
  {
    id: 30,
    name: 'Organic Tomato',
    weight: '500 g',
    price: 52,
    oldPrice: 65,
    category: 'organics',
    image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 31,
    name: 'Organic Banana',
    weight: '6 pcs',
    price: 45,
    oldPrice: 55,
    category: 'organics',
    image: 'https://images.unsplash.com/photo-1603833665858-e61d17a86224?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 32,
    name: 'Organic Spinach',
    weight: '200 g',
    price: 35,
    oldPrice: 42,
    category: 'organics',
    image: 'https://images.unsplash.com/photo-1574316071802-0d684efa7bf5?auto=format&fit=crop&w=900&q=80',
  },
  // === Mangoes & Melons ===
  {
    id: 33,
    name: 'Watermelon',
    weight: '1 pc (2-3 kg)',
    price: 55,
    oldPrice: 70,
    category: 'mangoes-melons',
    image: 'https://images.unsplash.com/photo-1589984662646-e7b2e4962f18?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 34,
    name: 'Mango Alphonso',
    weight: '4 pcs',
    price: 180,
    oldPrice: 220,
    category: 'mangoes-melons',
    image: 'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=900&q=80',
  },
  // === New Launches ===
  {
    id: 35,
    name: 'Cherry Tomato',
    weight: '200 g',
    price: 42,
    oldPrice: 55,
    category: 'new-launches',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 36,
    name: 'Baby Corn Pack',
    weight: '200 g',
    price: 38,
    oldPrice: 48,
    category: 'new-launches',
    image: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=900&q=80',
  },
  // === Flowers & Leaves ===
  {
    id: 37,
    name: 'Jasmine Flowers',
    weight: '100 g',
    price: 28,
    oldPrice: 35,
    category: 'flowers-leaves',
    image: 'https://images.unsplash.com/photo-1490750967868-88aa4f44baee?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 38,
    name: 'Banana Leaf',
    weight: '2 pcs',
    price: 15,
    oldPrice: 20,
    category: 'flowers-leaves',
    image: 'https://images.unsplash.com/photo-1509515837298-2c67a3933321?auto=format&fit=crop&w=900&q=80',
  },
  // === Cuts & Sprouts ===
  {
    id: 39,
    name: 'Moong Sprouts',
    weight: '200 g',
    price: 24,
    oldPrice: 30,
    category: 'cuts-sprouts',
    image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 40,
    name: 'Mixed Vegetable Cut',
    weight: '300 g',
    price: 45,
    oldPrice: 55,
    category: 'cuts-sprouts',
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=80',
  },
  // === Bouquets & Plants ===
  {
    id: 41,
    name: 'Money Plant',
    weight: '1 pot',
    price: 99,
    oldPrice: 130,
    category: 'bouquets-plants',
    image: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 42,
    name: 'Fresh Rose Bouquet',
    weight: '12 stems',
    price: 249,
    oldPrice: 320,
    category: 'bouquets-plants',
    image: 'https://images.unsplash.com/photo-1455659817273-f96807779a8a?auto=format&fit=crop&w=900&q=80',
  },
  // === More Fresh Fruits ===
  {
    id: 43,
    name: 'Apple Shimla',
    weight: '4 pcs',
    price: 85,
    oldPrice: 100,
    category: 'fresh-fruits',
    image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 44,
    name: 'Pear Williams',
    weight: '4 pcs',
    price: 95,
    oldPrice: 115,
    category: 'fresh-fruits',
    image: 'https://images.unsplash.com/photo-1514756331096-242fdeb70d4a?auto=format&fit=crop&w=900&q=80',
  },
];

// Banner data for home carousel
export const BANNER_DATA = [
  {
    id: 'b1',
    title: "Season's Freshest Picks",
    subtitle: 'Up to 30% off on fruits & veggies',
    cta: 'Shop Now',
    tint: '#FFF6DE',
    accent: '#D86638',
    image: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=900&q=80',
    categoryId: 'fresh-fruits',
  },
  {
    id: 'b2',
    title: 'Organic & Fresh',
    subtitle: 'Certified organic produce for your family',
    cta: 'Explore',
    tint: '#ECFDF5',
    accent: '#10B981',
    image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=900&q=80',
    categoryId: 'organics',
  },
  {
    id: 'b3',
    title: 'Exotic Imports',
    subtitle: 'Avocados, blueberries & more',
    cta: 'View All',
    tint: '#F5F3FF',
    accent: '#8B5CF6',
    image: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=900&q=80',
    categoryId: 'exotics-premium',
  },
  {
    id: 'b4',
    title: 'Mango Mania 🥭',
    subtitle: 'Alphonso, Sindhura & melons at peak sweetness',
    cta: 'Order Now',
    tint: '#FFFBEB',
    accent: '#F59E0B',
    image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=900&q=80',
    categoryId: 'mangoes-melons',
  },
];

// Sort options for category / search
export const SORT_OPTIONS = [
  { id: 'relevance', label: 'Relevance' },
  { id: 'price_low', label: 'Price: Low → High' },
  { id: 'price_high', label: 'Price: High → Low' },
  { id: 'discount', label: 'Biggest Discount' },
  { id: 'name_asc', label: 'Name: A → Z' },
];

// Filter presets
export const FILTER_PRESETS = [
  { id: 'under50', label: 'Under ₹50', minPrice: 0, maxPrice: 50 },
  { id: '50to100', label: '₹50 – ₹100', minPrice: 50, maxPrice: 100 },
  { id: '100to200', label: '₹100 – ₹200', minPrice: 100, maxPrice: 200 },
  { id: 'above200', label: 'Above ₹200', minPrice: 200, maxPrice: 99999 },
];

export const initProducts = async () => {
  try {
    const response = await fetch(`${BASE_URL}/products`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const json = await response.json();

    if (json?.status && Array.isArray(json?.data)) {
      PRODUCTS = json.data;
      return;
    }

    if (Array.isArray(json)) {
      PRODUCTS = json;
      return;
    }

    if (Array.isArray(json?.products)) {
      PRODUCTS = json.products;
      return;
    }

    PRODUCTS = MOCK_PRODUCTS;
  } catch (error) {
    console.warn('Falling back to mock products', error);
    PRODUCTS = MOCK_PRODUCTS;
  }
};

export const getProducts = () => PRODUCTS;

export const CATEGORIES = CATEGORY_META;
