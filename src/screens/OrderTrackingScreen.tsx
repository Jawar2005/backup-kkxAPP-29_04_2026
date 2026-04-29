import React, { useEffect, useMemo, useState } from 'react';
import {
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useCart } from '../store/CartContext';
import { PRIMARY_COLOR } from '../constants';
import { formatCurrency, formatDateLabel, formatTimeLabel } from '../utils/shopHelpers';

const ORDER_FLOW = ['confirmed', 'packed', 'on_way', 'delivered'] as const;

const STEP_DETAILS = [
  { key: 'confirmed', title: 'Order Confirmed', detail: 'Your order was placed successfully.', icon: 'check-circle' },
  { key: 'packed', title: 'Packed & Ready', detail: 'Fresh products are being packed carefully.', icon: 'inventory' },
  { key: 'on_way', title: 'Out for Delivery', detail: 'Your rider is heading to your address.', icon: 'delivery-dining' },
  { key: 'delivered', title: 'Delivered', detail: 'Order delivered to your doorstep. Enjoy!', icon: 'home' },
];

const OrderTrackingScreen = ({ navigation, route }: any) => {
  const { orders } = useCart();
  const orderId = route?.params?.orderId;

  // FIX: Don't fallback to orders[0] — only show the requested order
  const order = useMemo(
    () => orders.find(entry => entry.id === orderId) ?? null,
    [orders, orderId]
  );

  // Simulated order status progression
  const [simulatedStatus, setSimulatedStatus] = useState<string>(order?.status ?? 'confirmed');

  useEffect(() => {
    if (!order || order.status === 'delivered') { return; }

    const currentIdx = ORDER_FLOW.indexOf(simulatedStatus as any);
    if (currentIdx >= ORDER_FLOW.length - 1) { return; }

    const timer = setTimeout(() => {
      setSimulatedStatus(ORDER_FLOW[currentIdx + 1]);
    }, 8000); // Progress every 8 seconds for demo

    return () => clearTimeout(timer);
  }, [simulatedStatus, order]);

  const timeline = useMemo(() => {
    const currentIndex = ORDER_FLOW.indexOf(simulatedStatus as any);
    return STEP_DETAILS.map((step, index) => ({
      ...step,
      completed: currentIndex >= index,
      isCurrent: currentIndex === index,
    }));
  }, [simulatedStatus]);

  if (!order) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.replace('MainTabs', { screen: 'Home' })}
            style={styles.headerBackBtn}
          >
            <Feather name="arrow-left" size={20} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Order Tracking</Text>
          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.emptyState}>
          <MaterialIcons name="search-off" size={48} color="#D1D5DB" />
          <Text style={styles.emptyTitle}>Order not found</Text>
          <Text style={styles.emptySubtitle}>This order may have been removed or doesn't exist.</Text>
          <TouchableOpacity
            style={styles.emptyBtn}
            onPress={() => navigation.replace('MainTabs', { screen: 'Home' })}
          >
            <Text style={styles.emptyBtnText}>Go to Home</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const isDelivered = simulatedStatus === 'delivered';

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.replace('MainTabs', { screen: 'Home' })}
          style={styles.headerBackBtn}
        >
          <Feather name="arrow-left" size={20} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order Tracking</Text>
        <TouchableOpacity>
          <Feather name="headphones" size={20} color="#111827" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Order summary card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryTopRow}>
            <View>
              <Text style={styles.orderId}>{order.id}</Text>
              <Text style={styles.orderMeta}>
                {formatDateLabel(order.createdAt)} at {formatTimeLabel(order.createdAt)}
              </Text>
            </View>
            <View style={[styles.statusBadge, isDelivered && styles.deliveredBadge]}>
              <Text style={[styles.statusText, isDelivered && styles.deliveredText]}>
                {simulatedStatus.replace('_', ' ')}
              </Text>
            </View>
          </View>

          {/* ETA card */}
          <View style={styles.etaCard}>
            <MaterialIcons name="schedule" size={18} color={PRIMARY_COLOR} />
            <View style={styles.etaCopy}>
              <Text style={styles.etaTitle}>
                {isDelivered ? 'Delivered' : 'Estimated delivery'}
              </Text>
              <Text style={styles.etaValue}>{order.deliverySlot}</Text>
            </View>
            {!isDelivered && (
              <View style={styles.liveTag}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>LIVE</Text>
              </View>
            )}
          </View>

          {/* Address */}
          <View style={styles.addressRow}>
            <MaterialIcons name="location-on" size={16} color="#9CA3AF" />
            <View style={{ flex: 1 }}>
              <Text style={styles.addressLabel}>Delivering to</Text>
              <Text style={styles.addressText}>{order.deliveryAddressSummary}</Text>
            </View>
          </View>
        </View>

        {/* Timeline */}
        <View style={styles.timelineCard}>
          <Text style={styles.sectionTitle}>Live Status</Text>
          {timeline.map((step, index) => (
            <View key={step.key} style={styles.timelineRow}>
              <View style={styles.timelineLeft}>
                <View style={[
                  styles.timelineDot,
                  step.completed && styles.timelineDotActive,
                  step.isCurrent && styles.timelineDotCurrent,
                ]}>
                  {step.completed ? (
                    <Feather name="check" size={14} color="#FFFFFF" />
                  ) : (
                    <Text style={styles.timelineDotNumber}>{index + 1}</Text>
                  )}
                </View>
                {index !== timeline.length - 1 && (
                  <View style={[
                    styles.timelineLine,
                    step.completed && styles.timelineLineActive,
                  ]} />
                )}
              </View>
              <View style={styles.timelineBody}>
                <Text style={[
                  styles.timelineTitle,
                  step.completed && styles.timelineTitleActive,
                  step.isCurrent && styles.timelineTitleCurrent,
                ]}>
                  {step.title}
                </Text>
                <Text style={styles.timelineText}>{step.detail}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Order items with images */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>
            Order Items ({order.items.length})
          </Text>
          {order.items.map((item, index) => (
            <View
              key={`${order.id}-${item.id}-${item.selectedSize ?? item.weight}-${index}`}
              style={styles.itemRow}
            >
              {item.image && (
                <Image source={{ uri: item.image }} style={styles.itemImage} />
              )}
              <View style={styles.itemCopy}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemMeta}>
                  {item.selectedSize ?? item.weight} × {item.quantity}
                </Text>
                {item.bestPriceRequest && (
                  <Text style={styles.itemBestPrice}>Best price applied</Text>
                )}
              </View>
              <Text style={styles.itemPrice}>{formatCurrency(item.price * item.quantity)}</Text>
            </View>
          ))}
        </View>

        {/* Payment summary */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Payment Summary</Text>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Payment method</Text>
            <Text style={styles.billValue}>{order.paymentMethod}</Text>
          </View>
          {order.pricing && (
            <>
              <View style={styles.billRow}>
                <Text style={styles.billLabel}>Item total</Text>
                <Text style={styles.billValue}>{formatCurrency(order.pricing.subtotal)}</Text>
              </View>
              <View style={styles.billRow}>
                <Text style={styles.billLabel}>Delivery fee</Text>
                <Text style={[styles.billValue, order.pricing.deliveryFee === 0 && styles.freeText]}>
                  {order.pricing.deliveryFee === 0 ? 'FREE' : formatCurrency(order.pricing.deliveryFee)}
                </Text>
              </View>
              <View style={styles.billDivider} />
            </>
          )}
          <View style={styles.billRow}>
            <Text style={styles.billTotalLabel}>Total paid</Text>
            <Text style={styles.billTotalValue}>{formatCurrency(order.totalAmount)}</Text>
          </View>
        </View>

        {/* Action buttons */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate('Help')}
          >
            <Feather name="headphones" size={16} color="#6B7280" />
            <Text style={styles.actionBtnText}>Need Help?</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.actionBtnPrimary]}
            onPress={() => navigation.replace('MainTabs', { screen: 'Home' })}
          >
            <Feather name="shopping-bag" size={16} color={PRIMARY_COLOR} />
            <Text style={[styles.actionBtnText, styles.actionBtnTextPrimary]}>Reorder</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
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
    paddingBottom: 24,
  },
  /* Summary card */
  summaryCard: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 8,
  },
  summaryTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  orderId: {
    color: '#111827',
    fontSize: 17,
    fontWeight: '800',
  },
  orderMeta: {
    color: '#9CA3AF',
    fontSize: 12,
    marginTop: 4,
  },
  statusBadge: {
    backgroundColor: '#FFF7ED',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  deliveredBadge: {
    backgroundColor: '#F0FDF4',
  },
  statusText: {
    color: '#F59E0B',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'capitalize',
  },
  deliveredText: {
    color: PRIMARY_COLOR,
  },
  /* ETA */
  etaCard: {
    backgroundColor: '#F0FDF4',
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    marginBottom: 14,
  },
  etaCopy: {
    flex: 1,
  },
  etaTitle: {
    color: '#9CA3AF',
    fontSize: 11,
    fontWeight: '600',
  },
  etaValue: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '800',
    marginTop: 2,
  },
  liveTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF2F2',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EF4444',
  },
  liveText: {
    color: '#EF4444',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  /* Address */
  addressRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
  },
  addressLabel: {
    color: '#9CA3AF',
    fontSize: 11,
    fontWeight: '600',
  },
  addressText: {
    color: '#4B5563',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 2,
  },
  /* Timeline */
  timelineCard: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 16,
  },
  timelineRow: {
    flexDirection: 'row',
    gap: 12,
  },
  timelineLeft: {
    alignItems: 'center',
    width: 30,
  },
  timelineDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineDotActive: {
    backgroundColor: PRIMARY_COLOR,
  },
  timelineDotCurrent: {
    backgroundColor: PRIMARY_COLOR,
    shadowColor: PRIMARY_COLOR,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 4,
  },
  timelineDotNumber: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '700',
  },
  timelineLine: {
    width: 2,
    flex: 1,
    minHeight: 24,
    backgroundColor: '#E5E7EB',
    marginVertical: 4,
  },
  timelineLineActive: {
    backgroundColor: PRIMARY_COLOR,
  },
  timelineBody: {
    flex: 1,
    paddingBottom: 16,
  },
  timelineTitle: {
    color: '#9CA3AF',
    fontSize: 14,
    fontWeight: '600',
  },
  timelineTitleActive: {
    color: '#111827',
    fontWeight: '700',
  },
  timelineTitleCurrent: {
    color: '#111827',
    fontWeight: '800',
  },
  timelineText: {
    color: '#9CA3AF',
    fontSize: 12,
    marginTop: 3,
    lineHeight: 17,
  },
  /* Items */
  sectionCard: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 8,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingBottom: 12,
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  itemImage: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
  },
  itemCopy: {
    flex: 1,
  },
  itemName: {
    color: '#111827',
    fontSize: 13,
    fontWeight: '700',
  },
  itemMeta: {
    color: '#9CA3AF',
    fontSize: 12,
    marginTop: 3,
  },
  itemBestPrice: {
    color: PRIMARY_COLOR,
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
  },
  itemPrice: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '800',
  },
  /* Bill */
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  billLabel: {
    color: '#9CA3AF',
    fontSize: 13,
    fontWeight: '500',
  },
  billValue: {
    color: '#111827',
    fontSize: 13,
    fontWeight: '700',
  },
  freeText: {
    color: PRIMARY_COLOR,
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
  /* Actions */
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    marginTop: 8,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  actionBtnPrimary: {
    borderColor: PRIMARY_COLOR,
    backgroundColor: '#F0FDF4',
  },
  actionBtnText: {
    color: '#6B7280',
    fontSize: 13,
    fontWeight: '700',
  },
  actionBtnTextPrimary: {
    color: PRIMARY_COLOR,
  },
  /* Empty state */
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '800',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    color: '#9CA3AF',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  emptyBtn: {
    backgroundColor: PRIMARY_COLOR,
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  emptyBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});

export default OrderTrackingScreen;
