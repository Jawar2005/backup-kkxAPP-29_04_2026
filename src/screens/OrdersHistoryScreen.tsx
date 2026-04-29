import React from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import { useCart } from '../store/CartContext';
import { PRIMARY_COLOR } from '../constants';
import { formatCurrency, formatDateLabel, formatTimeLabel } from '../utils/shopHelpers';

const STATUS_CONFIG: Record<string, { label: string; bg: string; color: string }> = {
  pending:   { label: 'Pending',    bg: '#FEF3C7', color: '#D97706' },
  confirmed: { label: 'Confirmed',  bg: '#DCFCE7', color: '#15803D' },
  packed:    { label: 'Packed',     bg: '#DBEAFE', color: '#1D4ED8' },
  on_way:    { label: 'On the way', bg: '#FEF3C7', color: '#D97706' },
  delivered: { label: 'Delivered',  bg: '#DCFCE7', color: '#15803D' },
  cancelled: { label: 'Cancelled',  bg: '#FEE2E2', color: '#DC2626' },
};

const OrdersHistoryScreen = ({ navigation }: any) => {
  const { orders } = useCart();

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>My Orders</Text>
        <Text style={styles.subtitle}>
          {orders.length} order{orders.length !== 1 ? 's' : ''} placed
        </Text>
      </View>

      <FlatList
        data={orders}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const statusCfg = STATUS_CONFIG[item.status] ?? STATUS_CONFIG.confirmed;
          return (
            <TouchableOpacity
              activeOpacity={0.88}
              style={styles.orderCard}
              onPress={() => navigation.navigate('OrderTracking', { orderId: item.id })}
            >
              {/* Top row */}
              <View style={styles.orderTopRow}>
                <View style={styles.orderIdWrap}>
                  <Text style={styles.orderId}>{item.id}</Text>
                  <Text style={styles.orderMeta}>
                    {formatDateLabel(item.createdAt)} · {formatTimeLabel(item.createdAt)}
                  </Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: statusCfg.bg }]}>
                  <Text style={[styles.statusText, { color: statusCfg.color }]}>
                    {statusCfg.label}
                  </Text>
                </View>
              </View>

              {/* Items preview */}
              <View style={styles.itemsRow}>
                {item.items.slice(0, 3).map((orderItem, idx) => (
                  <View key={idx} style={styles.itemChip}>
                    <Text style={styles.itemChipText} numberOfLines={1}>
                      {orderItem.quantity}× {orderItem.name}
                    </Text>
                  </View>
                ))}
                {item.items.length > 3 && (
                  <View style={[styles.itemChip, styles.itemChipMore]}>
                    <Text style={styles.itemChipMoreText}>+{item.items.length - 3}</Text>
                  </View>
                )}
              </View>

              {/* Bottom row */}
              <View style={styles.orderBottomRow}>
                <View>
                  <Text style={styles.orderAmount}>{formatCurrency(item.totalAmount)}</Text>
                  <Text style={styles.orderAddress} numberOfLines={1}>
                    📍 {item.deliveryAddressSummary}
                  </Text>
                </View>
                <View style={styles.trackBtn}>
                  <Text style={styles.trackBtnText}>Track Order</Text>
                  <Feather name="arrow-right" size={14} color={PRIMARY_COLOR} />
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={styles.emptyIconWrap}>
              <Feather name="package" size={36} color="#9CA3AF" />
            </View>
            <Text style={styles.emptyTitle}>No orders yet</Text>
            <Text style={styles.emptySubtitle}>
              Your placed orders will appear here automatically.
            </Text>
            <TouchableOpacity
              style={styles.shopNowBtn}
              onPress={() => navigation.navigate('Home')}
            >
              <Text style={styles.shopNowText}>Start Shopping</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  title: {
    color: '#111827',
    fontSize: 22,
    fontWeight: '900',
  },
  subtitle: {
    color: '#9CA3AF',
    fontSize: 13,
    marginTop: 4,
    fontWeight: '600',
  },
  listContent: {
    padding: 14,
    paddingBottom: 100,
  },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  orderTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  orderIdWrap: {},
  orderId: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '800',
  },
  orderMeta: {
    marginTop: 3,
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '500',
  },
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
  },
  itemsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 14,
  },
  itemChip: {
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    maxWidth: 140,
  },
  itemChipText: {
    color: '#374151',
    fontSize: 11,
    fontWeight: '600',
  },
  itemChipMore: {
    backgroundColor: '#ECFDF5',
  },
  itemChipMoreText: {
    color: PRIMARY_COLOR,
    fontSize: 11,
    fontWeight: '800',
  },
  orderBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 12,
  },
  orderAmount: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '900',
  },
  orderAddress: {
    color: '#9CA3AF',
    fontSize: 11,
    marginTop: 3,
    maxWidth: 200,
    fontWeight: '500',
  },
  trackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F0FDF4',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  trackBtnText: {
    color: PRIMARY_COLOR,
    fontSize: 12,
    fontWeight: '800',
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 80,
    paddingHorizontal: 32,
  },
  emptyIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 8,
  },
  emptySubtitle: {
    color: '#9CA3AF',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 24,
  },
  shopNowBtn: {
    backgroundColor: PRIMARY_COLOR,
    borderRadius: 14,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  shopNowText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});

export default OrdersHistoryScreen;
