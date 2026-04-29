import React from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import { PRIMARY_COLOR } from '../constants';

const MOCK_NOTIFICATIONS = [
  {
    id: '1',
    type: 'order',
    icon: 'package',
    title: 'Order Delivered!',
    description: 'Your order KX-482913 has been delivered successfully.',
    time: '2 hours ago',
    read: false,
  },
  {
    id: '2',
    type: 'offer',
    icon: 'tag',
    title: '🎉 Flash Sale — 30% Off',
    description: 'Exotic fruits at their lowest prices. Shop now before stocks run out!',
    time: '5 hours ago',
    read: false,
  },
  {
    id: '3',
    type: 'order',
    icon: 'truck',
    title: 'Out for Delivery',
    description: 'Your rider is on the way with order KX-938271.',
    time: '1 day ago',
    read: true,
  },
  {
    id: '4',
    type: 'offer',
    icon: 'gift',
    title: 'New Promo Code: FRESH10',
    description: 'Use code FRESH10 and get 10% off your first order!',
    time: '2 days ago',
    read: true,
  },
  {
    id: '5',
    type: 'info',
    icon: 'info',
    title: 'KaikariXpress Updated',
    description: 'New features: Best Price Negotiation, Expanded product catalog.',
    time: '3 days ago',
    read: true,
  },
];

const NotificationsScreen = ({ navigation }: any) => {
  const unreadCount = MOCK_NOTIFICATIONS.filter(n => !n.read).length;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={22} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <TouchableOpacity>
          <Text style={styles.markAll}>Mark all read</Text>
        </TouchableOpacity>
      </View>

      {unreadCount > 0 && (
        <View style={styles.unreadBanner}>
          <Text style={styles.unreadText}>{unreadCount} new notification{unreadCount > 1 ? 's' : ''}</Text>
        </View>
      )}

      <FlatList
        data={MOCK_NOTIFICATIONS}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={[styles.notificationCard, !item.read && styles.unreadCard]}>
            <View style={[styles.iconWrap, !item.read && styles.iconWrapUnread]}>
              <Feather name={item.icon as any} size={18} color={!item.read ? PRIMARY_COLOR : '#8A80A1'} />
            </View>
            <View style={styles.notifBody}>
              <Text style={styles.notifTitle}>{item.title}</Text>
              <Text style={styles.notifDesc}>{item.description}</Text>
              <Text style={styles.notifTime}>{item.time}</Text>
            </View>
            {!item.read && <View style={styles.unreadDot} />}
          </View>
        )}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  headerTitle: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '800',
  },
  markAll: {
    color: PRIMARY_COLOR,
    fontSize: 12,
    fontWeight: '800',
  },
  unreadBanner: {
    backgroundColor: '#ECFDF5',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  unreadText: {
    color: PRIMARY_COLOR,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  notificationCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    marginBottom: 10,
    gap: 12,
    alignItems: 'flex-start',
  },
  unreadCard: {
    borderWidth: 1,
    borderColor: '#E7D8FF',
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapUnread: {
    backgroundColor: '#F0E6FF',
  },
  notifBody: {
    flex: 1,
  },
  notifTitle: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '700',
  },
  notifDesc: {
    color: '#6B617F',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
  },
  notifTime: {
    color: '#A39AB7',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 6,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: PRIMARY_COLOR,
    marginTop: 4,
  },
});

export default NotificationsScreen;
