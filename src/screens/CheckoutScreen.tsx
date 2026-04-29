import React, { useCallback, useMemo, useState } from 'react';
import {
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import Feather from 'react-native-vector-icons/Feather';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AddressEditorModal from '../components/AddressEditorModal';
import { useCart } from '../store/CartContext';
import PaymentSuccessModal from '../components/PaymentSuccessModal';
import PromoCodeModal from '../components/PromoCodeModal';
import StorageService, { Address, Order } from '../services/StorageService';
import { PRIMARY_COLOR } from '../constants';
import { formatCurrency } from '../utils/shopHelpers';
import { Toast } from '../components/Toast';

const DELIVERY_SLOTS = ['10-20 mins', '20-30 mins', '30-45 mins'];
const PAYMENT_OPTIONS = [
  { id: 'cod', label: 'Cash on Delivery', icon: 'payments' },
  { id: 'upi', label: 'UPI', icon: 'account-balance' },
  { id: 'card', label: 'Debit Card', icon: 'credit-card' },
  { id: 'wallet', label: 'Wallet', icon: 'account-balance-wallet' },
];

const CheckoutScreen = ({ navigation }: any) => {
  const { cartItems, placeOrder, appliedPromo, getPricingBreakdown } = useCart();
  const insets = useSafeAreaInsets();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(DELIVERY_SLOTS[0]);
  const [selectedPayment, setSelectedPayment] = useState('Cash on Delivery');
  const [addressModalVisible, setAddressModalVisible] = useState(false);
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  const [slotModalVisible, setSlotModalVisible] = useState(false);
  const [promoModalVisible, setPromoModalVisible] = useState(false);
  const [editorVisible, setEditorVisible] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  // FIX: Flag to prevent empty-cart guard from firing after order placement
  const [isOrderPlaced, setIsOrderPlaced] = useState(false);
  const [isPlacing, setIsPlacing] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState<'success' | 'info' | 'error'>('error');

  const showToast = (msg: string, type: 'success' | 'info' | 'error' = 'error') => {
    setToastMsg(msg);
    setToastType(type);
    setToastVisible(true);
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const pricing = useMemo(() => getPricingBreakdown(), [cartItems, appliedPromo, getPricingBreakdown]);
  const selectedAddress = addresses.find(address => address.id === selectedAddressId) ?? null;

  const loadAddresses = useCallback(async () => {
    const storedAddresses = await StorageService.getAddresses();
    setAddresses(storedAddresses);
    const defaultAddress = storedAddresses.find(address => address.isDefault) ?? storedAddresses[0] ?? null;
    setSelectedAddressId(current => current ?? defaultAddress?.id ?? null);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadAddresses();
    }, [loadAddresses])
  );

  // FIX: Guard only fires if order NOT placed (prevents race condition)
  useFocusEffect(
    useCallback(() => {
      if (!cartItems.length && !isOrderPlaced) {
        navigation.replace('MainTabs', { screen: 'Home' });
      }
    }, [cartItems.length, navigation, isOrderPlaced])
  );

  const handleCreateAddress = async (address: Address) => {
    if (address.id) {
      await StorageService.updateAddress(address.id, address);
    } else {
      await StorageService.addAddress(address);
    }
    await loadAddresses();
  };

  const handlePlaceOrder = async () => {
    if (isPlacing) { return; }
    if (!cartItems.length) {
      showToast('Please add items before placing an order.', 'error');
      navigation.navigate('MainTabs', { screen: 'Home' });
      return;
    }

    if (!selectedAddress) {
      showToast('Please add or select a delivery address.', 'error');
      return;
    }

    try {
      setIsPlacing(true);
      setIsOrderPlaced(true); // Set BEFORE placeOrder clears cart
      const order = await placeOrder({
        deliveryAddress: selectedAddress,
        deliverySlot: selectedTimeSlot,
        paymentMethod: selectedPayment,
        pricing,
      });
      setPlacedOrder(order);
    } catch (error) {
      setIsOrderPlaced(false);
      console.error('Order placement error:', error);
      showToast('Could not place your order. Please try again.', 'error');
    } finally {
      setIsPlacing(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBackBtn}>
          <Feather name="arrow-left" size={20} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={[styles.scrollContent, { paddingBottom: 100 + insets.bottom }]} showsVerticalScrollIndicator={false}>
        {/* Cart items thumbnail strip */}
        {cartItems.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.thumbStrip}>
            {cartItems.map(item => (
              <View key={item.id} style={styles.thumbItem}>
                <Image source={{ uri: item.image }} style={styles.thumbImg} />
                <Text style={styles.thumbName} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.thumbQty}>×{item.quantity}</Text>
              </View>
            ))}
          </ScrollView>
        )}

        {/* Address */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderLeft}>
              <MaterialIcons name="location-on" size={18} color={PRIMARY_COLOR} />
              <Text style={styles.sectionTitle}>Delivery address</Text>
            </View>
            <TouchableOpacity onPress={() => setAddressModalVisible(true)}>
              <Text style={styles.sectionAction}>Change</Text>
            </TouchableOpacity>
          </View>
          {selectedAddress ? (
            <View style={styles.addressCard}>
              <View style={styles.addressBody}>
                <Text style={styles.addressTitle}>{selectedAddress.type.toUpperCase()}</Text>
                <Text style={styles.addressText}>{selectedAddress.fullAddress}</Text>
                {selectedAddress.landmark ? (
                  <Text style={styles.addressMeta}>📍 {selectedAddress.landmark}</Text>
                ) : null}
                <Text style={styles.addressMeta}>
                  {selectedAddress.area ? `${selectedAddress.area}, ` : ''}{selectedAddress.city || 'Dindigul'}
                </Text>
              </View>
            </View>
          ) : (
            <TouchableOpacity style={styles.addAddressCard} onPress={() => setEditorVisible(true)}>
              <Feather name="plus-circle" size={18} color={PRIMARY_COLOR} />
              <Text style={styles.addAddressText}>Add a delivery address</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Delivery slot */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderLeft}>
              <MaterialIcons name="schedule" size={18} color={PRIMARY_COLOR} />
              <Text style={styles.sectionTitle}>Delivery slot</Text>
            </View>
            <TouchableOpacity onPress={() => setSlotModalVisible(true)}>
              <Text style={styles.sectionAction}>Change</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.selectionRow}>
            <Text style={styles.selectionValue}>{selectedTimeSlot}</Text>
            <View style={styles.slotBadge}>
              <Text style={styles.slotBadgeText}>Fastest</Text>
            </View>
          </View>
        </View>

        {/* Payment */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderLeft}>
              <MaterialIcons name="credit-card" size={18} color={PRIMARY_COLOR} />
              <Text style={styles.sectionTitle}>Payment</Text>
            </View>
            <TouchableOpacity onPress={() => setPaymentModalVisible(true)}>
              <Text style={styles.sectionAction}>Change</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.selectionRow}>
            <Text style={styles.selectionValue}>{selectedPayment}</Text>
          </View>
        </View>

        {/* Offers */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderLeft}>
              <MaterialIcons name="local-offer" size={18} color={PRIMARY_COLOR} />
              <Text style={styles.sectionTitle}>Offers</Text>
            </View>
            <TouchableOpacity onPress={() => setPromoModalVisible(true)}>
              <Text style={styles.sectionAction}>Manage</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.offerCard} onPress={() => setPromoModalVisible(true)}>
            <View style={styles.offerCopy}>
              <Text style={styles.offerTitle}>
                {appliedPromo?.isValid ? `${appliedPromo.promoCode?.code} applied ✓` : 'Add promo code'}
              </Text>
              <Text style={styles.offerText}>
                {appliedPromo?.isValid
                  ? `You save ${formatCurrency(appliedPromo.discount)}`
                  : 'Apply a code to lower your payable amount.'}
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        {/* Bill details */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderLeft}>
            <MaterialIcons name="receipt-long" size={18} color="#111827" />
            <Text style={styles.sectionTitle}>Bill details</Text>
          </View>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Item total</Text>
            <Text style={styles.billValue}>{formatCurrency(pricing.subtotal)}</Text>
          </View>
          {pricing.discount > 0 && (
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Discount</Text>
              <Text style={styles.billDiscount}>- {formatCurrency(pricing.discount)}</Text>
            </View>
          )}
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Delivery fee</Text>
            <Text style={[styles.billValue, pricing.deliveryFee === 0 && styles.freeText]}>
              {pricing.deliveryFee === 0 ? 'FREE' : formatCurrency(pricing.deliveryFee)}
            </Text>
          </View>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Handling charge</Text>
            <Text style={styles.billValue}>{formatCurrency(pricing.handlingCharge)}</Text>
          </View>
          <View style={styles.billDivider} />
          <View style={styles.billRow}>
            <Text style={styles.billTotalLabel}>To pay</Text>
            <Text style={styles.billTotalValue}>{formatCurrency(pricing.total)}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View>
          <Text style={styles.footerAmount}>{formatCurrency(pricing.total)}</Text>
          <Text style={styles.footerCaption}>Payable now</Text>
        </View>
        <TouchableOpacity
          style={[styles.placeOrderButton, isPlacing && styles.placeOrderDisabled]}
          onPress={handlePlaceOrder}
          disabled={isPlacing}
        >
          <Text style={styles.placeOrderText}>
            {isPlacing ? 'Placing...' : 'Place Order'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Address selection modal */}
      <Modal visible={addressModalVisible} transparent animationType="slide" onRequestClose={() => setAddressModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.bottomSheet}>
            <View style={styles.bottomSheetHeader}>
              <Text style={styles.bottomSheetTitle}>Select address</Text>
              <TouchableOpacity onPress={() => setAddressModalVisible(false)} style={styles.sheetCloseBtn}>
                <Feather name="x" size={18} color="#111827" />
              </TouchableOpacity>
            </View>
            {addresses.map(address => (
              <TouchableOpacity
                key={address.id}
                style={[
                  styles.sheetOption,
                  selectedAddressId === address.id && styles.sheetOptionSelected,
                ]}
                onPress={() => {
                  setSelectedAddressId(address.id);
                  setAddressModalVisible(false);
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.sheetOptionTitle}>{address.type.toUpperCase()}</Text>
                  <Text style={styles.sheetOptionText}>{address.fullAddress}</Text>
                </View>
                {selectedAddressId === address.id && <Feather name="check-circle" size={18} color={PRIMARY_COLOR} />}
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.sheetAddButton} onPress={() => {
              setAddressModalVisible(false);
              setEditorVisible(true);
            }}>
              <Feather name="plus" size={16} color={PRIMARY_COLOR} />
              <Text style={styles.sheetAddText}>Add new address</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Delivery slot modal */}
      <Modal visible={slotModalVisible} transparent animationType="slide" onRequestClose={() => setSlotModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.bottomSheet}>
            <View style={styles.bottomSheetHeader}>
              <Text style={styles.bottomSheetTitle}>Choose delivery slot</Text>
              <TouchableOpacity onPress={() => setSlotModalVisible(false)} style={styles.sheetCloseBtn}>
                <Feather name="x" size={18} color="#111827" />
              </TouchableOpacity>
            </View>
            {DELIVERY_SLOTS.map(slot => (
              <TouchableOpacity
                key={slot}
                style={[styles.sheetOption, selectedTimeSlot === slot && styles.sheetOptionSelected]}
                onPress={() => {
                  setSelectedTimeSlot(slot);
                  setSlotModalVisible(false);
                }}
              >
                <Text style={styles.sheetOptionTitle}>{slot}</Text>
                {selectedTimeSlot === slot && <Feather name="check-circle" size={18} color={PRIMARY_COLOR} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      {/* Payment method modal */}
      <Modal visible={paymentModalVisible} transparent animationType="slide" onRequestClose={() => setPaymentModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.bottomSheet}>
            <View style={styles.bottomSheetHeader}>
              <Text style={styles.bottomSheetTitle}>Choose payment method</Text>
              <TouchableOpacity onPress={() => setPaymentModalVisible(false)} style={styles.sheetCloseBtn}>
                <Feather name="x" size={18} color="#111827" />
              </TouchableOpacity>
            </View>
            {PAYMENT_OPTIONS.map(option => (
              <TouchableOpacity
                key={option.id}
                style={[styles.sheetOption, selectedPayment === option.label && styles.sheetOptionSelected]}
                onPress={() => {
                  setSelectedPayment(option.label);
                  setPaymentModalVisible(false);
                }}
              >
                <View style={styles.paymentOptionRow}>
                  <MaterialIcons name={option.icon as any} size={20} color="#6B7280" />
                  <Text style={styles.sheetOptionTitle}>{option.label}</Text>
                </View>
                {selectedPayment === option.label && <Feather name="check-circle" size={18} color={PRIMARY_COLOR} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      <AddressEditorModal
        visible={editorVisible}
        address={null}
        onClose={() => setEditorVisible(false)}
        onSave={handleCreateAddress}
      />

      {/* FIX: Separate handlers for "Continue Shopping" vs "Track Order" */}
      <PaymentSuccessModal
        visible={!!placedOrder}
        isSuccess={true}
        orderNumber={placedOrder?.id}
        totalAmount={placedOrder?.totalAmount}
        onContinueShopping={() => {
          setPlacedOrder(null);
          navigation.replace('MainTabs', { screen: 'Home' });
        }}
        onTrackOrder={() => {
          const orderId = placedOrder?.id;
          setPlacedOrder(null);
          if (orderId) {
            navigation.replace('OrderTracking', { orderId });
          } else {
            navigation.replace('MainTabs', { screen: 'Home' });
          }
        }}
        onClose={() => {
          const orderId = placedOrder?.id;
          setPlacedOrder(null);
          if (orderId) {
            navigation.replace('OrderTracking', { orderId });
          } else {
            navigation.replace('MainTabs', { screen: 'Home' });
          }
        }}
      />

      <PromoCodeModal
        visible={promoModalVisible}
        onClose={() => setPromoModalVisible(false)}
        cartTotal={pricing.subtotal}
      />

      <Toast
        visible={toastVisible}
        message={toastMsg}
        type={toastType}
        onHide={() => setToastVisible(false)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F2',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
  },
  headerBackBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: '#111827',
    fontSize: 17,
    fontWeight: '800',
  },
  headerSpacer: {
    width: 36,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  /* Thumbnail strip */
  thumbStrip: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  thumbItem: {
    alignItems: 'center',
    marginRight: 14,
    width: 60,
  },
  thumbImg: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: '#F5F5F5',
  },
  thumbName: {
    color: '#6B7280',
    fontSize: 10,
    fontWeight: '500',
    marginTop: 4,
    textAlign: 'center',
  },
  thumbQty: {
    color: '#111827',
    fontSize: 11,
    fontWeight: '800',
    marginTop: 2,
  },
  /* Section card */
  sectionCard: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '800',
  },
  sectionAction: {
    color: PRIMARY_COLOR,
    fontSize: 12,
    fontWeight: '800',
  },
  /* Address */
  addressCard: {
    flexDirection: 'row',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 14,
  },
  addressBody: {
    flex: 1,
  },
  addressTitle: {
    color: '#111827',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 4,
  },
  addressText: {
    color: '#5E5475',
    fontSize: 13,
    lineHeight: 18,
  },
  addressMeta: {
    color: '#9CA3AF',
    fontSize: 12,
    marginTop: 4,
  },
  addAddressCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 14,
  },
  addAddressText: {
    color: PRIMARY_COLOR,
    fontSize: 13,
    fontWeight: '800',
  },
  /* Selection row */
  selectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 14,
  },
  selectionValue: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
  },
  slotBadge: {
    backgroundColor: '#F0FDF4',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  slotBadgeText: {
    color: PRIMARY_COLOR,
    fontSize: 10,
    fontWeight: '800',
  },
  /* Offer */
  offerCard: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    borderRadius: 12,
    padding: 14,
  },
  offerCopy: {
    flex: 1,
  },
  offerTitle: {
    color: '#111827',
    fontSize: 13,
    fontWeight: '800',
  },
  offerText: {
    color: '#6B7280',
    fontSize: 12,
    marginTop: 4,
  },
  /* Bill */
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  billLabel: {
    color: '#6B7280',
    fontSize: 13,
    fontWeight: '500',
  },
  billValue: {
    color: '#111827',
    fontSize: 13,
    fontWeight: '700',
  },
  billDiscount: {
    color: '#22C55E',
    fontSize: 13,
    fontWeight: '800',
  },
  freeText: {
    color: '#22C55E',
  },
  billDivider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 12,
  },
  billTotalLabel: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '800',
  },
  billTotalValue: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '900',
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
    paddingTop: 14,
    // paddingBottom set dynamically via insets
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: -4 },
    shadowRadius: 8,
  },
  footerAmount: {
    color: '#111827',
    fontSize: 20,
    fontWeight: '900',
  },
  footerCaption: {
    color: '#9CA3AF',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  placeOrderButton: {
    backgroundColor: PRIMARY_COLOR,
    borderRadius: 14,
    paddingHorizontal: 24,
    paddingVertical: 14,
  },
  placeOrderDisabled: {
    opacity: 0.7,
  },
  placeOrderText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  /* Modals */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  bottomSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
  },
  bottomSheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  bottomSheetTitle: {
    color: '#111827',
    fontSize: 17,
    fontWeight: '800',
  },
  sheetCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  sheetOptionSelected: {
    backgroundColor: '#F0FDF4',
    borderRadius: 10,
    paddingHorizontal: 10,
    marginHorizontal: -10,
  },
  sheetOptionTitle: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '700',
  },
  sheetOptionText: {
    color: '#6B7280',
    fontSize: 12,
    marginTop: 4,
    maxWidth: 260,
  },
  paymentOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sheetAddButton: {
    marginTop: 14,
    borderRadius: 12,
    backgroundColor: '#F0FDF4',
    paddingVertical: 14,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  sheetAddText: {
    color: PRIMARY_COLOR,
    fontWeight: '800',
  },
});

export default CheckoutScreen;
