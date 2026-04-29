import React, { useMemo, useState } from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useCart } from '../store/CartContext';
import { useProducts } from '../store/ProductContext';
import { PRIMARY_COLOR, BACKGROUND_COLOR } from '../constants';
import { formatCurrency } from '../utils/shopHelpers';
import { CartItemCard } from '../components/CartItemCard';
import { ProductCard } from '../components/ProductCard';
import { BestPriceModal } from '../components/BestPriceModal';
import { Toast } from '../components/Toast';

const CartScreen = ({ navigation }: any) => {
  const {
    cartItems,
    cartCount,
    removeFromCart,
    appliedPromo,
    estimatedSavings,
    amountToFreeShipping,
    getPricingBreakdown,
    requestBestPrice,
    clearBestPrice,
  } = useCart();
  const { products } = useProducts();
  const insets = useSafeAreaInsets();

  const pricing = getPricingBreakdown();

  // Best price modal state (per-item)
  const [bestPriceItem, setBestPriceItem] = useState<any>(null);
  const [bestPriceModalVisible, setBestPriceModalVisible] = useState(false);

  // Toast state
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState<'success' | 'info' | 'error'>('success');

  const showToast = (msg: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastMsg(msg);
    setToastType(type);
    setToastVisible(true);
  };

  // ── Suggest products from same/related categories as cart items ──
  const suggestedProducts = useMemo(() => {
    const inCartIds = new Set(cartItems.map(c => c.productId));
    const cartCategories = new Set(cartItems.map(c => c.category).filter(Boolean));

    const sameCategory = products.filter(
      p => !inCartIds.has(p.id) && cartCategories.has(p.category)
    );
    const otherProducts = products.filter(
      p => !inCartIds.has(p.id) && !cartCategories.has(p.category)
    );

    return [...sameCategory, ...otherProducts].slice(0, 8);
  }, [products, cartItems]);

  const handleCheckout = () => {
    if (!cartItems.length) { return; }
    navigation.navigate('Checkout');
  };

  const handleAskBestPrice = (item: any) => {
    setBestPriceItem(item);
    setBestPriceModalVisible(true);
  };

  const handleBestPriceSubmit = (requestedPrice: number, note?: string) => {
    if (!bestPriceItem) return;
    const result = requestBestPrice(bestPriceItem.id, requestedPrice, note);
    if (result) {
      showToast(`Best price ${formatCurrency(result.approvedPrice)} applied! 🎉`, 'success');
    } else {
      showToast('Could not apply best price', 'error');
    }
    setTimeout(() => {
      setBestPriceModalVisible(false);
    }, 1500);
  };

  const handleClearBestPrice = (cartItemId: string, itemName: string) => {
    clearBestPrice(cartItemId);
    showToast(`Best price removed for ${itemName}`, 'info');
  };

  // Footer height for scroll padding
  const FOOTER_HEIGHT = 80 + insets.bottom;

  // ── Empty cart → Navigate to Home ──
  if (!cartItems.length) {
    return (
      <SafeAreaView style={styles.emptyContainer}>
        <View style={styles.emptyIconWrap}>
          <Feather name="shopping-bag" size={48} color="#D1D5DB" />
        </View>
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.emptySubtitle}>
          Add items and they'll show up here. Start shopping to get fast delivery!
        </Text>
        <TouchableOpacity
          style={styles.browseBtn}
          onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })}
        >
          <Text style={styles.browseBtnText}>Browse Products</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const freeDeliveryThreshold = pricing.subtotal + amountToFreeShipping;

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* ── Header ── */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBackBtn}>
            <Feather name="arrow-left" size={20} color="#111827" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Cart</Text>
            <Text style={styles.headerCount}>{cartCount} item{cartCount !== 1 ? 's' : ''}</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })}>
            <Feather name="home" size={20} color="#111827" />
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={[styles.scrollContent, { paddingBottom: FOOTER_HEIGHT + 16 }]}
          showsVerticalScrollIndicator={false}
        >
          {/* ── Savings Banner ── */}
          {estimatedSavings > 0 && (
            <View style={styles.savingsBanner}>
              <Text style={styles.savingsBannerText}>
                Yay! You <Text style={styles.savingsBold}>saved {formatCurrency(estimatedSavings)}</Text> on this order
              </Text>
              <Feather name="chevron-down" size={14} color="#1E88E5" />
            </View>
          )}

          {/* ── Coupons & Offers Section ── */}
          <View style={styles.couponsBanner}>
            <View style={styles.couponsBadge}>
              <Text style={styles.couponsBadgeText}>NEW</Text>
            </View>
            <Text style={styles.couponsText}>Apply coupons + payment offers & save more</Text>
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.sectionCardTitle}>Coupons & offers</Text>

            <TouchableOpacity style={styles.couponRow} onPress={() => navigation.navigate('Checkout')}>
              <View style={styles.couponIconWrap}>
                <MaterialIcons name="local-offer" size={20} color="#22C55E" />
              </View>
              <Text style={styles.couponRowText}>View coupons</Text>
              <Feather name="chevron-right" size={18} color="#9CA3AF" />
            </TouchableOpacity>

            <View style={styles.couponDivider} />

            <TouchableOpacity style={styles.couponRow}>
              <View style={styles.couponIconWrap}>
                <MaterialIcons name="credit-card" size={20} color="#6366F1" />
              </View>
              <Text style={styles.couponRowText}>View payment offers</Text>
              <Feather name="chevron-right" size={18} color="#9CA3AF" />
            </TouchableOpacity>
          </View>

          {/* ── Delivery Time & Cart Items ── */}
          <View style={styles.sectionCard}>
            <View style={styles.deliveryHeader}>
              <View style={styles.deliveryLeft}>
                <MaterialIcons name="schedule" size={22} color="#111827" />
                <View>
                  <Text style={styles.deliveryTitle}>Delivering in 8 mins</Text>
                  <Text style={styles.deliverySubtitle}>{cartCount} item{cartCount !== 1 ? 's' : ''}</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.scheduleBtn}>
                <MaterialIcons name="event" size={16} color="#22C55E" />
                <Text style={styles.scheduleBtnText}>Schedule</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.itemsDivider} />

            {cartItems.map(item => (
              <CartItemCard
                key={item.id}
                item={item}
                onPress={() => navigation.navigate('ProductDetails', { product: item })}
                onRemove={() => removeFromCart(item.id)}
                onAskBestPrice={() => handleAskBestPrice(item)}
                onClearBestPrice={() => handleClearBestPrice(item.id, item.name)}
              />
            ))}

            <TouchableOpacity
              style={styles.addMoreRow}
              onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })}
            >
              <Text style={styles.addMoreText}>Forgot something? </Text>
              <Text style={styles.addMoreLink}>Add More Items</Text>
            </TouchableOpacity>
          </View>

          {/* ── Bill Summary ── */}
          <View style={styles.billCard}>
            <View style={styles.billHeaderRow}>
              <MaterialIcons name="receipt-long" size={20} color="#111827" />
              <Text style={styles.billTitle}>Bill Summary</Text>
            </View>

            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Item Total</Text>
              <View style={styles.billValueRow}>
                {estimatedSavings > 0 && (
                  <Text style={styles.billOldValue}>{formatCurrency(pricing.subtotal + estimatedSavings)}</Text>
                )}
                <Text style={styles.billValue}>{formatCurrency(pricing.subtotal)}</Text>
              </View>
            </View>

            <View style={styles.billRow}>
              <View>
                <Text style={styles.billLabel}>Delivery Fee</Text>
                {pricing.deliveryFee > 0 && (
                  <Text style={styles.freeDeliveryHint}>
                    Free above {formatCurrency(freeDeliveryThreshold)} (Unlock by adding {formatCurrency(amountToFreeShipping)} more)
                  </Text>
                )}
              </View>
              <Text style={styles.billValue}>{formatCurrency(pricing.deliveryFee)}</Text>
            </View>

            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Handling Fee</Text>
              <View style={styles.billValueRow}>
                {pricing.handlingCharge === 0 ? (
                  <Text style={styles.freeText}>FREE</Text>
                ) : (
                  <Text style={styles.billValue}>{formatCurrency(pricing.handlingCharge)}</Text>
                )}
              </View>
            </View>

            <View style={styles.billDivider} />

            <View style={styles.billRow}>
              <Text style={styles.billTotalLabel}>To Pay</Text>
              <View style={styles.billValueRow}>
                {estimatedSavings > 0 && (
                  <Text style={styles.billOldValue}>
                    {formatCurrency(pricing.total + estimatedSavings)}
                  </Text>
                )}
                <Text style={styles.billTotalValue}>{formatCurrency(pricing.total)}</Text>
              </View>
            </View>
          </View>

          {/* ── You might also like ── */}
          {suggestedProducts.length > 0 && (
            <View style={styles.suggestedSection}>
              <View style={styles.suggestedHeader}>
                <Text style={styles.suggestedTitle}>You might also like</Text>
                <Text style={styles.suggestedHeart}>💗</Text>
              </View>
              <FlatList
                horizontal
                data={suggestedProducts}
                showsHorizontalScrollIndicator={false}
                keyExtractor={item => `sugg-${item.id}`}
                contentContainerStyle={styles.suggestedList}
                renderItem={({ item }) => (
                  <View style={styles.suggestedItem}>
                    <ProductCard
                      item={item}
                      cardWidth={130}
                      onPress={() => navigation.push('ProductDetails', { product: item })}
                    />
                  </View>
                )}
              />
            </View>
          )}
        </ScrollView>
      </SafeAreaView>

      {/* ── Footer — Zepto dual payment bar ── */}
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View style={styles.footerLeft}>
          <Text style={styles.footerLabel}>To Pay</Text>
          <Text style={styles.footerAmount}>{formatCurrency(pricing.total)}</Text>
        </View>
        <View style={styles.footerButtons}>
          <TouchableOpacity style={styles.payOnlineBtn} onPress={handleCheckout}>
            <Text style={styles.payOnlineText}>Pay Online</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.payCashBtn} onPress={handleCheckout}>
            <Text style={styles.payCashText}>Pay Cash/UPI</Text>
            <Text style={styles.payCashSub}>(on delivery)</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Best Price Modal (per-item) */}
      <BestPriceModal
        visible={bestPriceModalVisible}
        onClose={() => setBestPriceModalVisible(false)}
        item={bestPriceItem}
        onSubmit={handleBestPriceSubmit}
      />

      {/* Toast */}
      <Toast
        visible={toastVisible}
        message={toastMsg}
        type={toastType}
        onHide={() => setToastVisible(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F2',
  },
  /* Header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  headerBackBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '800',
  },
  headerCount: {
    color: '#9CA3AF',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
  },
  scrollContent: {
    // paddingBottom is set dynamically based on insets
  },
  /* Savings Banner */
  savingsBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E3F2FD',
    paddingVertical: 10,
    paddingHorizontal: 16,
    gap: 6,
  },
  savingsBannerText: {
    color: '#1565C0',
    fontSize: 13,
    fontWeight: '600',
  },
  savingsBold: {
    fontWeight: '900',
  },
  /* Coupons banner */
  couponsBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingVertical: 10,
    paddingHorizontal: 16,
    gap: 8,
  },
  couponsBadge: {
    backgroundColor: '#22C55E',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  couponsBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  couponsText: {
    color: '#15803D',
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },
  /* Section card */
  sectionCard: {
    backgroundColor: '#FFFFFF',
    marginTop: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  sectionCardTitle: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 12,
  },
  /* Coupon rows */
  couponRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  couponIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  couponRowText: {
    flex: 1,
    color: '#111827',
    fontSize: 14,
    fontWeight: '600',
  },
  couponDivider: {
    height: 1,
    borderStyle: 'dashed',
    borderWidth: 0.5,
    borderColor: '#E5E7EB',
    marginLeft: 52,
  },
  /* Delivery header */
  deliveryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  deliveryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  deliveryTitle: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '800',
  },
  deliverySubtitle: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 1,
  },
  scheduleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F0FDF4',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  scheduleBtnText: {
    color: '#22C55E',
    fontSize: 12,
    fontWeight: '700',
  },
  itemsDivider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginBottom: 4,
  },
  /* Add more items */
  addMoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 14,
    paddingBottom: 4,
  },
  addMoreText: {
    color: '#6B7280',
    fontSize: 13,
    fontWeight: '500',
  },
  addMoreLink: {
    color: '#F43F5E',
    fontSize: 13,
    fontWeight: '700',
  },
  /* Bill summary */
  billCard: {
    backgroundColor: '#FFFFFF',
    marginTop: 8,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  billHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  billTitle: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '800',
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  billLabel: {
    color: '#6B7280',
    fontSize: 13,
    fontWeight: '500',
  },
  billValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  billValue: {
    color: '#111827',
    fontSize: 13,
    fontWeight: '700',
  },
  billOldValue: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '500',
    textDecorationLine: 'line-through',
  },
  freeDeliveryHint: {
    color: '#22C55E',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  freeText: {
    color: '#22C55E',
    fontSize: 13,
    fontWeight: '800',
  },
  billDivider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 10,
  },
  billTotalLabel: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '800',
  },
  billTotalValue: {
    color: '#111827',
    fontSize: 17,
    fontWeight: '900',
  },
  /* Suggested products */
  suggestedSection: {
    backgroundColor: '#FFFFFF',
    marginTop: 8,
    paddingVertical: 16,
  },
  suggestedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  suggestedTitle: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '800',
  },
  suggestedHeart: {
    fontSize: 16,
  },
  suggestedList: {
    paddingHorizontal: 16,
    gap: 10,
  },
  suggestedItem: {
    width: 130,
  },
  /* Footer */
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingHorizontal: 16,
    paddingTop: 12,
    // paddingBottom is set dynamically via insets
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: -4 },
    shadowRadius: 8,
  },
  footerLeft: {
    marginRight: 4,
  },
  footerLabel: {
    color: '#6B7280',
    fontSize: 11,
    fontWeight: '600',
  },
  footerAmount: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '900',
  },
  footerButtons: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
  },
  payOnlineBtn: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#111827',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  payOnlineText: {
    color: '#111827',
    fontSize: 13,
    fontWeight: '800',
  },
  payCashBtn: {
    flex: 1.3,
    backgroundColor: '#F43F5E',
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  payCashText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  payCashSub: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 10,
    fontWeight: '600',
    marginTop: 1,
  },
  /* Empty state */
  emptyContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyIconWrap: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    color: '#111827',
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 8,
  },
  emptySubtitle: {
    color: '#9CA3AF',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  browseBtn: {
    backgroundColor: PRIMARY_COLOR,
    borderRadius: 14,
    paddingHorizontal: 28,
    paddingVertical: 14,
  },
  browseBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
});

export default CartScreen;
