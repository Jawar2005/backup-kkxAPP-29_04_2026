import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import StorageService, { Address, Order, OrderItem } from '../services/StorageService';
import { PromoValidationResult, validatePromoCode, calculateSavings } from '../services/PromoCodeManager';
import { AbandonedCart, BestPriceRequest, CartAnalytics, CartItemEnhanced, WishlistItem } from '../types/index';
import {
  FREE_DELIVERY_THRESHOLD,
  getBestPriceFloor,
  getCartItemKey,
  getOrderPricing,
  getTotalOriginalPrice,
} from '../utils/shopHelpers';

const MAX_QUANTITY_PER_ITEM = 20;
const CART_PERSIST_DEBOUNCE_MS = 500;
const STORAGE_KEY = 'kaikari_cart';
const ORDERS_KEY = 'kaikari_orders';
const WISHLIST_KEY = 'kaikari_wishlist';
const ABANDONED_CART_KEY = 'kaikari_abandoned_cart';
const PROMO_KEY = 'kaikari_applied_promo';

export type CartItem = CartItemEnhanced & {
  baseUnitPrice: number;
};

type PlaceOrderInput = {
  deliveryAddress?: Address;
  deliverySlot: string;
  paymentMethod: string;
  pricing?: {
    subtotal: number;
    discount: number;
    deliveryFee: number;
    handlingCharge: number;
    total: number;
    savings: number;
  };
};

/* ── Cart-level Best Price discount calculator ── */
const calculateCartBestPriceDiscount = (total: number): number => {
  if (total <= 0) return 0;
  if (total <= 100) return 2;
  if (total <= 300) return 5;
  if (total <= 500) return 10;
  if (total <= 750) return 15;
  if (total <= 1000) return 25;
  // Above ₹1000: ₹25 base + ₹5 per additional ₹500
  return 25 + Math.floor((total - 1000) / 500) * 5;
};

type CartContextType = {
  cartItems: CartItem[];
  orders: Order[];
  addToCart: (item: any) => void;
  removeFromCart: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, type: 'increase' | 'decrease', amount?: number) => void;
  placeOrder: (input: PlaceOrderInput) => Promise<Order>;
  getItemCount: (productId: number, selectedSize?: string | null) => number;
  cartCount: number;
  cartTotal: number;
  clearCart: () => void;
  error: string | null;
  wishlist: WishlistItem[];
  addToWishlist: (item: any) => void;
  removeFromWishlist: (productId: number, selectedSize?: string | null) => void;
  isInWishlist: (productId: number, selectedSize?: string | null) => boolean;
  moveToCart: (item: WishlistItem) => void;
  appliedPromo: PromoValidationResult | undefined;
  applyPromoCode: (code: string) => void;
  removePromo: () => void;
  estimatedSavings: number;
  amountToFreeShipping: number;
  cartAnalytics: CartAnalytics;
  saveAbandonedCart: () => Promise<void>;
  abandonedCart: AbandonedCart | null;
  recoverAbandonedCart: () => void;
  requestBestPrice: (cartItemId: string, requestedPrice: number, note?: string) => BestPriceRequest | undefined;
  clearBestPrice: (cartItemId: string) => void;
  getPricingBreakdown: () => {
    subtotal: number;
    discount: number;
    deliveryFee: number;
    handlingCharge: number;
    total: number;
    savings: number;
  };
  /* Cart-level best price */
  isBestPriceActive: boolean;
  bestPriceDiscount: number;
  toggleBestPrice: () => void;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

const normalizeCartItem = (raw: any): CartItem => {
  const productId = Number(raw?.productId ?? raw?.id ?? 0);
  const selectedSize = raw?.selectedSize ?? null;
  const baseUnitPrice = Math.max(
    1,
    Number(raw?.baseUnitPrice ?? raw?.unitPrice ?? raw?.price ?? 0)
  );
  const unitPrice = Math.max(1, Number(raw?.unitPrice ?? raw?.price ?? baseUnitPrice));

  return {
    id: String(raw?.id ?? getCartItemKey(productId, selectedSize)),
    productId,
    name: String(raw?.name ?? 'Fresh item'),
    image: String(raw?.image ?? ''),
    weight: String(raw?.weight ?? '1 pack'),
    price: Number(raw?.price ?? unitPrice),
    baseUnitPrice,
    unitPrice,
    oldPrice: raw?.oldPrice ? Number(raw.oldPrice) : undefined,
    quantity: Math.max(1, Number(raw?.quantity ?? 1)),
    selectedSize,
    stockLimit: raw?.stockLimit ? Number(raw.stockLimit) : MAX_QUANTITY_PER_ITEM,
    deliveryTime: raw?.deliveryTime ? String(raw.deliveryTime) : '12 mins',
    category: raw?.category ? String(raw.category) : undefined,
    bestPriceRequest: raw?.bestPriceRequest ?? null,
  };
};

const mergeOrders = (storedOrders: Order[], legacyOrders: any[]) => {
  const normalizedLegacyOrders: Order[] = (Array.isArray(legacyOrders) ? legacyOrders : []).map(order => ({
    id: String(order.id),
    items: (Array.isArray(order.items) ? order.items : []).map(
      (item: any): OrderItem => ({
        id: Number(item.id ?? item.productId ?? 0),
        name: String(item.name ?? 'Fresh item'),
        weight: String(item.weight ?? '1 pack'),
        basePrice: Number(item.basePrice ?? item.price ?? 0),
        price: Number(item.price ?? 0),
        quantity: Number(item.quantity ?? 1),
        image: item.image,
        selectedSize: item.selectedSize ?? null,
        category: item.category,
        bestPriceRequest: item.bestPriceRequest ?? null,
      })
    ),
    deliveryAddress: order.deliveryAddress,
    deliveryAddressSummary: String(order.deliveryAddressSummary ?? order.deliveryAddress?.fullAddress ?? 'Address unavailable'),
    deliverySlot: String(order.deliverySlot ?? '10-20 mins'),
    paymentMethod: String(order.paymentMethod ?? 'Cash on Delivery'),
    totalAmount: Number(order.totalAmount ?? 0),
    pricing: order.pricing ?? getOrderPricing(Number(order.totalAmount ?? 0), 0, 0),
    status: order.status ?? 'confirmed',
    createdAt: String(order.createdAt ?? order.date ?? new Date().toISOString()),
    deliveredAt: order.deliveredAt,
  }));

  const seen = new Set<string>();
  return [...storedOrders, ...normalizedLegacyOrders]
    .filter(order => {
      if (seen.has(order.id)) {
        return false;
      }
      seen.add(order.id);
      return true;
    })
    .sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime());
};

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [appliedPromo, setAppliedPromo] = useState<PromoValidationResult | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [abandonedCart, setAbandonedCart] = useState<AbandonedCart | null>(null);
  const [isBestPriceActive, setIsBestPriceActive] = useState(false);
  const persistTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [
          storedCart,
          legacyOrders,
          storedWishlist,
          storedPromo,
          storedAbandoned,
          storageOrders,
        ] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY),
          AsyncStorage.getItem(ORDERS_KEY),
          AsyncStorage.getItem(WISHLIST_KEY),
          AsyncStorage.getItem(PROMO_KEY),
          AsyncStorage.getItem(ABANDONED_CART_KEY),
          StorageService.getOrders(),
        ]);

        if (storedCart) {
          const parsedCart = JSON.parse(storedCart);
          setCartItems(Array.isArray(parsedCart) ? parsedCart.map(normalizeCartItem) : []);
        }

        const parsedLegacyOrders = legacyOrders ? JSON.parse(legacyOrders) : [];
        setOrders(mergeOrders(storageOrders, parsedLegacyOrders));

        if (storedWishlist) {
          const parsedWishlist = JSON.parse(storedWishlist);
          setWishlist(Array.isArray(parsedWishlist) ? parsedWishlist : []);
        }

        if (storedPromo) {
          setAppliedPromo(JSON.parse(storedPromo));
        }

        if (storedAbandoned) {
          const parsedAbandoned = JSON.parse(storedAbandoned);
          setAbandonedCart(parsedAbandoned);
        }
      } catch (loadError) {
        console.warn('Failed to load cart data', loadError);
        setError('Failed to load cart data');
      }
    };

    loadData();
  }, []);

  useEffect(() => {
    if (persistTimeoutRef.current) {
      clearTimeout(persistTimeoutRef.current);
    }

    persistTimeoutRef.current = setTimeout(async () => {
      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
      } catch (persistError) {
        console.error('Failed to persist cart', persistError);
        setError('Failed to save cart changes');
      }
    }, CART_PERSIST_DEBOUNCE_MS);

    return () => {
      if (persistTimeoutRef.current) {
        clearTimeout(persistTimeoutRef.current);
      }
    };
  }, [cartItems]);

  useEffect(() => {
    const persistWishlist = async () => {
      try {
        await AsyncStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
      } catch (persistError) {
        console.error('Failed to persist wishlist', persistError);
      }
    };

    persistWishlist();
  }, [wishlist]);

  useEffect(() => {
    const persistPromo = async () => {
      try {
        if (appliedPromo?.isValid) {
          await AsyncStorage.setItem(PROMO_KEY, JSON.stringify(appliedPromo));
          return;
        }

        await AsyncStorage.removeItem(PROMO_KEY);
      } catch (persistError) {
        console.error('Failed to persist promo', persistError);
      }
    };

    persistPromo();
  }, [appliedPromo]);

  useEffect(() => {
    const persistOrders = async () => {
      try {
        await AsyncStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
      } catch (persistError) {
        console.error('Failed to persist orders', persistError);
      }
    };

    persistOrders();
  }, [orders]);

  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);
  const cartTotal = cartItems.reduce((total, item) => total + item.unitPrice * item.quantity, 0);
  const totalOriginalPrice = getTotalOriginalPrice(cartItems);
  const estimatedSavings = calculateSavings(cartTotal, [totalOriginalPrice], appliedPromo);
  const amountToFreeShipping = Math.max(0, FREE_DELIVERY_THRESHOLD - cartTotal);

  // Cart-level best price discount — always recalculated from latest cartTotal
  const bestPriceDiscount = isBestPriceActive ? calculateCartBestPriceDiscount(cartTotal) : 0;

  // Reset best price if cart becomes empty
  React.useEffect(() => {
    if (cartItems.length === 0 && isBestPriceActive) {
      setIsBestPriceActive(false);
    }
  }, [cartItems.length, isBestPriceActive]);

  const toggleBestPrice = () => {
    if (cartItems.length === 0) return;
    setIsBestPriceActive(prev => !prev);
  };

  const getPricingBreakdown = () => {
    const basePricing = getOrderPricing(cartTotal, appliedPromo?.discount ?? 0, estimatedSavings);
    // Apply cart-level best price discount to the total
    if (bestPriceDiscount > 0) {
      const adjustedTotal = Math.max(0, basePricing.total - bestPriceDiscount);
      return {
        ...basePricing,
        total: adjustedTotal,
        savings: basePricing.savings + bestPriceDiscount,
      };
    }
    return basePricing;
  };

  const cartAnalytics: CartAnalytics = {
    totalCartValue: cartTotal,
    itemCount: cartCount,
    uniqueProducts: cartItems.length,
    avgItemPrice: cartCount > 0 ? cartTotal / cartCount : 0,
    estimatedSavings,
    deliveryFeeStatus: cartTotal >= FREE_DELIVERY_THRESHOLD ? 'free' : 'paid',
    amountToFreeship: amountToFreeShipping,
  };

  const addToCart = (product: any) => {
    try {
      const productId = Number(product?.productId ?? product?.id);
      if (!productId) {
        setError('Invalid product selected');
        return;
      }

      const selectedSize = product?.selectedSize ?? null;
      const cartItemId = getCartItemKey(productId, selectedSize);
      const baseUnitPrice = Math.max(
        1,
        Number(product?.baseUnitPrice ?? product?.unitPrice ?? product?.price ?? 0)
      );
      const nextStockLimit = Math.min(
        MAX_QUANTITY_PER_ITEM,
        Math.max(1, Number(product?.stockLimit ?? MAX_QUANTITY_PER_ITEM))
      );

      setCartItems(previousItems => {
        const existingItem = previousItems.find(item => item.id === cartItemId);

        if (existingItem) {
          if (existingItem.quantity >= nextStockLimit) {
            setError(`Only ${nextStockLimit} items available for this product`);
            return previousItems;
          }

          return previousItems.map(item =>
            item.id === cartItemId
              ? {
                  ...item,
                  quantity: item.quantity + 1,
                  baseUnitPrice,
                  oldPrice: Number(product?.oldPrice ?? item.oldPrice ?? baseUnitPrice),
                  stockLimit: nextStockLimit,
                  unitPrice: item.bestPriceRequest ? item.unitPrice : baseUnitPrice,
                }
              : item
          );
        }

        setError(null);
        return [
          ...previousItems,
          normalizeCartItem({
            ...product,
            id: cartItemId,
            productId,
            unitPrice: baseUnitPrice,
            baseUnitPrice,
            stockLimit: nextStockLimit,
            deliveryTime: product?.deliveryTime ?? '12 mins',
          }),
        ];
      });
    } catch (addError) {
      console.error('Failed to add product to cart', addError);
      setError('Failed to add item to cart');
    }
  };

  const updateQuantity = (
    cartItemId: string,
    type: 'increase' | 'decrease',
    amount = 1
  ) => {
    setCartItems(previousItems => {
      const updatedItems = previousItems
        .map(item => {
          if (item.id !== cartItemId) {
            return item;
          }

          const maxQuantity = Math.min(item.stockLimit ?? MAX_QUANTITY_PER_ITEM, MAX_QUANTITY_PER_ITEM);
          const nextQuantity =
            type === 'increase'
              ? Math.min(item.quantity + amount, maxQuantity)
              : Math.max(0, item.quantity - amount);

          if (type === 'increase' && nextQuantity === item.quantity) {
            setError(`Only ${maxQuantity} items available for this product`);
          }

          return {
            ...item,
            quantity: nextQuantity,
          };
        })
        .filter(item => item.quantity > 0);

      return updatedItems;
    });
  };

  const removeFromCart = (cartItemId: string) => {
    setCartItems(previousItems => previousItems.filter(item => item.id !== cartItemId));
  };

  const clearCart = () => {
    setCartItems([]);
    setAppliedPromo(undefined);
    setIsBestPriceActive(false);
    setError(null);
  };

  const getItemCount = (productId: number, selectedSize?: string | null) => {
    const cartItemId = getCartItemKey(productId, selectedSize);
    return cartItems.find(item => item.id === cartItemId)?.quantity ?? 0;
  };

  const addToWishlist = (product: any) => {
    const selectedSize = product?.selectedSize ?? null;
    if (isInWishlist(product.id, selectedSize)) {
      removeFromWishlist(product.id, selectedSize);
      return;
    }

    const wishlistItem: WishlistItem = {
      productId: Number(product.id),
      name: String(product.name ?? 'Fresh item'),
      image: String(product.image ?? ''),
      unitPrice: Number(product.unitPrice ?? product.price ?? 0),
      selectedSize,
      addedAt: new Date().toISOString(),
      weight: String(product.weight ?? '1 pack'),
    };

    setWishlist(previousItems => [...previousItems, wishlistItem]);
  };

  const removeFromWishlist = (productId: number, selectedSize?: string | null) => {
    setWishlist(previousItems =>
      previousItems.filter(
        item => !(item.productId === productId && item.selectedSize === (selectedSize ?? null))
      )
    );
  };

  const isInWishlist = (productId: number, selectedSize?: string | null) =>
    wishlist.some(
      item => item.productId === productId && item.selectedSize === (selectedSize ?? null)
    );

  const moveToCart = (item: WishlistItem) => {
    addToCart({
      id: item.productId,
      productId: item.productId,
      name: item.name,
      image: item.image,
      weight: item.weight,
      selectedSize: item.selectedSize,
      unitPrice: item.unitPrice,
      price: item.unitPrice,
    });
    removeFromWishlist(item.productId, item.selectedSize);
  };

  const applyPromoCode = (code: string) => {
    const result = validatePromoCode(code, cartTotal);
    if (result.isValid) {
      setAppliedPromo(result);
      setError(null);
      return;
    }

    setError(result.message);
  };

  const removePromo = () => {
    setAppliedPromo(undefined);
    setError(null);
  };

  const saveAbandonedCart = async () => {
    try {
      if (cartItems.length === 0) {
        return;
      }

      const savedCart: AbandonedCart = {
        items: cartItems,
        total: cartTotal,
        lastSaved: new Date().toISOString(),
      };

      await AsyncStorage.setItem(ABANDONED_CART_KEY, JSON.stringify(savedCart));
      setAbandonedCart(savedCart);
    } catch (saveError) {
      console.error('Failed to save abandoned cart', saveError);
    }
  };

  const recoverAbandonedCart = () => {
    if (!abandonedCart?.items?.length) {
      return;
    }

    setCartItems(abandonedCart.items.map(normalizeCartItem));
    setAbandonedCart(null);
    AsyncStorage.removeItem(ABANDONED_CART_KEY);
  };

  const requestBestPrice = (
    cartItemId: string,
    requestedPrice: number,
    note?: string
  ) => {
    const roundedRequest = Math.max(1, Math.round(requestedPrice));
    let createdRequest: BestPriceRequest | undefined;

    setCartItems(previousItems =>
      previousItems.map(item => {
        if (item.id !== cartItemId) {
          return item;
        }

        const basePrice = item.baseUnitPrice;
        const bestPossiblePrice = getBestPriceFloor(basePrice);
        const approvedPrice = Math.min(
          Math.max(bestPossiblePrice, roundedRequest),
          Math.max(1, basePrice - 1)
        );

        createdRequest = {
          id: `bpr_${Date.now()}`,
          cartItemId,
          productId: item.productId,
          productName: item.name,
          requestedPrice: roundedRequest,
          approvedPrice,
          note: note?.trim() || undefined,
          message:
            roundedRequest >= bestPossiblePrice
              ? 'Best price approved for this item.'
              : 'We reviewed the request and applied our best available price.',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        return {
          ...item,
          unitPrice: approvedPrice,
          bestPriceRequest: createdRequest,
        };
      })
    );

    if (!createdRequest) {
      setError('Unable to request best price for this item');
      return undefined;
    }

    setError(null);
    return createdRequest;
  };

  const clearBestPrice = (cartItemId: string) => {
    setCartItems(previousItems =>
      previousItems.map(item =>
        item.id === cartItemId
          ? {
              ...item,
              unitPrice: item.baseUnitPrice,
              bestPriceRequest: null,
            }
          : item
      )
    );
  };

  const placeOrder = async (input: PlaceOrderInput): Promise<Order> => {
    if (cartItems.length === 0) {
      throw new Error('Cart is empty');
    }

    const pricing = input.pricing ?? getPricingBreakdown();
    const createdAt = new Date().toISOString();
    const orderId = `KX-${Date.now().toString().slice(-6)}`;
    const deliveryAddressSummary =
      input.deliveryAddress?.fullAddress ?? 'Pickup and delivery address pending';

    const order: Order = {
      id: orderId,
      items: cartItems.map(
        (item): OrderItem => ({
          id: item.productId,
          name: item.name,
          weight: item.selectedSize ?? item.weight,
          basePrice: item.baseUnitPrice,
          price: item.unitPrice,
          quantity: item.quantity,
          image: item.image,
          selectedSize: item.selectedSize ?? null,
          category: item.category,
          bestPriceRequest: item.bestPriceRequest ?? null,
        })
      ),
      deliveryAddress: input.deliveryAddress,
      deliveryAddressSummary,
      deliverySlot: input.deliverySlot,
      paymentMethod: input.paymentMethod,
      totalAmount: pricing.total,
      pricing,
      status: 'confirmed',
      createdAt,
    };

    const savedOrder = await StorageService.addOrder(order);
    setOrders(previousOrders => [savedOrder, ...previousOrders.filter(existing => existing.id !== savedOrder.id)]);
    setCartItems([]);
    setAppliedPromo(undefined);
    setAbandonedCart(null);
    await AsyncStorage.removeItem(ABANDONED_CART_KEY);
    setError(null);

    return savedOrder;
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        orders,
        addToCart,
        removeFromCart,
        updateQuantity,
        placeOrder,
        getItemCount,
        cartCount,
        cartTotal,
        clearCart,
        error,
        wishlist,
        addToWishlist,
        removeFromWishlist,
        isInWishlist,
        moveToCart,
        appliedPromo,
        applyPromoCode,
        removePromo,
        estimatedSavings,
        amountToFreeShipping,
        cartAnalytics,
        saveAbandonedCart,
        abandonedCart,
        recoverAbandonedCart,
        requestBestPrice,
        clearBestPrice,
        getPricingBreakdown,
        isBestPriceActive,
        bestPriceDiscount,
        toggleBestPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
