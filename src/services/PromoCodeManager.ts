/**
 * Promo Code Validation Utility
 * Handles discount code validation and calculation
 */

import { PromoCode } from '../types/index';

// Available promo codes database
export const PROMO_CODES_DB: PromoCode[] = [
  {
    code: 'FRESH10',
    discount: 10,
    discountType: 'percentage',
    description: 'First order discount',
    active: true,
    minAmount: 0,
  },
  {
    code: 'FLAT50',
    discount: 50,
    discountType: 'fixed',
    description: 'Get ₹50 off on orders above ₹500',
    active: true,
    minAmount: 500,
  },
  {
    code: 'SAVE20',
    discount: 20,
    discountType: 'percentage',
    description: 'Save 20% on your order',
    active: true,
    minAmount: 200,
  },
  {
    code: 'FREESHIP',
    discount: 40,
    discountType: 'fixed',
    description: 'Free shipping on this order',
    active: true,
    minAmount: 300,
  },
];

export interface PromoValidationResult {
  isValid: boolean;
  discount: number;
  message: string;
  promoCode?: PromoCode;
}

/**
 * Validate promo code and calculate discount
 */
export const validatePromoCode = (
  code: string,
  cartTotal: number
): PromoValidationResult => {
  if (!code || code.trim() === '') {
    return {
      isValid: false,
      discount: 0,
      message: 'Please enter a promo code',
    };
  }

  const normalizedCode = code.toUpperCase().trim();
  const promoCode = PROMO_CODES_DB.find(
    (p) => p.code.toUpperCase() === normalizedCode
  );

  if (!promoCode) {
    return {
      isValid: false,
      discount: 0,
      message: 'Invalid promo code',
    };
  }

  if (!promoCode.active) {
    return {
      isValid: false,
      discount: 0,
      message: 'This promo code is no longer active',
    };
  }

  if (promoCode.minAmount && cartTotal < promoCode.minAmount) {
    return {
      isValid: false,
      discount: 0,
      message: `Minimum order amount ₹${promoCode.minAmount} required`,
    };
  }

  if (promoCode.expiryDate && new Date() > new Date(promoCode.expiryDate)) {
    return {
      isValid: false,
      discount: 0,
      message: 'This promo code has expired',
    };
  }

  const discountAmount =
    promoCode.discountType === 'percentage'
      ? (cartTotal * promoCode.discount) / 100
      : promoCode.discount;

  return {
    isValid: true,
    discount: Math.min(discountAmount, cartTotal), // Don't exceed cart total
    message: `Promo code applied! You save ₹${Math.floor(
      Math.min(discountAmount, cartTotal)
    )}`,
    promoCode,
  };
};

/**
 * Calculate total savings including discounts and delivery fee
 */
export const calculateSavings = (
  cartTotal: number,
  oldPrices: number[],
  appliedPromo?: PromoValidationResult
): number => {
  const originalPrice = oldPrices.reduce((a, b) => a + b, 0);
  let savings = originalPrice - cartTotal;

  if (appliedPromo?.isValid) {
    savings += appliedPromo.discount;
  }

  // Add delivery fee saved
  if (cartTotal > 200) {
    savings += 40; // Free delivery saves ₹40
  }

  return Math.max(0, savings);
};

/**
 * Format promo code for display
 */
export const formatPromoDisplay = (promoCode: PromoCode): string => {
  const discountStr =
    promoCode.discountType === 'percentage'
      ? `${promoCode.discount}%`
      : `₹${promoCode.discount}`;

  return `${promoCode.code} - ${discountStr} off`;
};
