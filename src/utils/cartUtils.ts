/**
 * Cart Utility Hooks and Helper Functions
 * Reusable logic for cart functionality
 */

import { useCallback } from 'react';
import { useCart } from '../store/CartContext';

/**
 * Hook for managing cart item quantity with quick presets
 * Provides preset quantities like 1, 2, 5, 10
 */
export const useCartQuantity = (cartItemId: string) => {
  const { updateQuantity, cartItems } = useCart();
  const currentItem = cartItems.find((item) => item.id === cartItemId);
  const currentQty = currentItem?.quantity ?? 0;

  const quickSetQuantity = useCallback(
    (amount: number) => {
      const diff = amount - currentQty;
      if (diff > 0) {
        updateQuantity(cartItemId, 'increase', diff);
      } else if (diff < 0) {
        updateQuantity(cartItemId, 'decrease', Math.abs(diff));
      }
    },
    [cartItemId, currentQty, updateQuantity]
  );

  return {
    currentQty,
    quickSetQuantity,
    increment: () => updateQuantity(cartItemId, 'increase', 1),
    decrement: () => updateQuantity(cartItemId, 'decrease', 1),
  };
};

/**
 * Calculate cart metrics for analytics
 */
export const useCartMetrics = () => {
  const { cartItems, cartTotal, cartAnalytics } = useCart();

  return {
    totalItemQuantity: cartItems.reduce((acc, item) => acc + item.quantity, 0),
    productCount: cartItems.length,
    totalValue: cartTotal,
    avgPrice: cartItems.length > 0 ? cartTotal / cartItems.length : 0,
    ...cartAnalytics,
  };
};

/**
 * Format prices with INR currency
 */
export const formatPrice = (price: number | undefined): string => {
  if (!price || price < 0) return '₹0';
  return `₹${Math.floor(price)}`;
};

/**
 * Calculate line total for a cart item
 */
export const calculateLineTotal = (unitPrice: number, quantity: number): number => {
  return Math.max(0, unitPrice) * quantity;
};

/**
 * Calculate discount savings percentage
 */
export const calculateSavingsPercentage = (oldPrice: number, currentPrice: number): number => {
  if (!oldPrice || oldPrice <= 0) return 0;
  return Math.round(((oldPrice - currentPrice) / oldPrice) * 100);
};

/**
 * Format time since abandoned
 */
export const formatTimeSince = (isoDateString: string): string => {
  try {
    const date = new Date(isoDateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  } catch {
    return 'unknown';
  }
};

/**
 * Validate cart before checkout
 */
export const validateCart = (items: any[], minAmount: number = 100): { valid: boolean; message?: string } => {
  if (!items || items.length === 0) {
    return { valid: false, message: 'Your cart is empty' };
  }

  const total = items.reduce((acc, item) => {
    const price = item.unitPrice ?? item.price ?? 0;
    return acc + Math.max(0, price) * item.quantity;
  }, 0);

  if (total < minAmount) {
    return {
      valid: false,
      message: `Minimum order amount is ₹${minAmount}. Add ₹${minAmount - total} more to proceed.`,
    };
  }

  // Check if any item has quantity 0
  if (items.some((item) => item.quantity <= 0)) {
    return { valid: false, message: 'Please remove items with quantity 0' };
  }

  return { valid: true };
};

/**
 * Generate summary for cart
 */
export const getCartSummary = (items: any[]): string => {
  if (!items || items.length === 0) return 'Empty cart';
  const uniqueProducts = items.length;
  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
  return `${totalItems} items, ${uniqueProducts} product${uniqueProducts > 1 ? 's' : ''}`;
};
