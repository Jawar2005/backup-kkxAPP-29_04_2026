/**
 * Enhanced types for e-commerce app
 * Includes wishlist, promo codes, and cart enhancements
 */

export type PromoCode = {
  code: string;
  discount: number; // Discount percentage (0-100)
  discountType: 'percentage' | 'fixed'; // Fixed amount or percentage
  minAmount?: number; // Minimum cart amount to apply
  maxUsage?: number;
  expiryDate?: string;
  description: string;
  active: boolean;
};

export type WishlistItem = {
  productId: number;
  name: string;
  image: string;
  unitPrice: number;
  selectedSize?: string | null;
  addedAt: string;
  weight: string;
};

export type CartItemEnhanced = {
  id: string;
  productId: number;
  name: string;
  price?: number;
  unitPrice: number;
  baseUnitPrice?: number;
  oldPrice?: number;
  quantity: number;
  image: string;
  weight: string;
  selectedSize?: string | null;
  stockLimit?: number; // Max available stock
  deliveryTime?: string;
  category?: string;
  bestPriceRequest?: BestPriceRequest | null;
};

export type BestPriceRequest = {
  id: string;
  cartItemId: string;
  productId: number;
  productName: string;
  requestedPrice: number;
  approvedPrice: number;
  note?: string;
  message: string;
  createdAt: string;
  updatedAt: string;
};

export type AbandonedCart = {
  items: CartItemEnhanced[];
  total: number;
  lastSaved: string;
  recoveryToken?: string;
};

export type CartAnalytics = {
  totalCartValue: number;
  itemCount: number;
  uniqueProducts: number;
  avgItemPrice: number;
  estimatedSavings: number;
  deliveryFeeStatus: 'free' | 'paid';
  amountToFreeship: number; // How much more to add for free shipping
};
