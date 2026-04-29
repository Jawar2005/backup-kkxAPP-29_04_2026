import React, { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Feather from 'react-native-vector-icons/Feather';
import StorageService, { Address, UserProfile } from '../services/StorageService';
import { useCart } from '../store/CartContext';
import { PRIMARY_COLOR } from '../constants';

interface MenuItem {
  id: number;
  icon: string;
  label: string;
  sublabel: string;
  action: string;
  iconBg: string;
  matIcon?: string;
}

const ProfileScreen = ({ navigation }: any) => {
  const { orders } = useCart();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);

  const menuItems: MenuItem[] = [
    { id: 1, matIcon: 'person', icon: 'edit-2', label: 'Edit Profile', sublabel: 'Name, email, phone', action: 'EditProfile', iconBg: '#EFF6FF' },
    { id: 2, matIcon: 'location-on', icon: 'map-pin', label: 'Addresses', sublabel: 'Saved delivery locations', action: 'ManageAddresses', iconBg: '#FFF7ED' },
    { id: 3, icon: 'package', label: 'Past Orders', sublabel: `${orders.length} order${orders.length !== 1 ? 's' : ''} placed`, action: 'PastOrders', iconBg: '#F0FDF4' },
    { id: 4, icon: 'bell', label: 'Notifications', sublabel: 'Offers & delivery updates', action: 'Notifications', iconBg: '#FEF3C7' },
    { id: 5, icon: 'settings', label: 'Settings', sublabel: 'App preferences', action: 'Settings', iconBg: '#F5F3FF' },
    { id: 6, icon: 'help-circle', label: 'Help & Support', sublabel: 'FAQs, chat & call', action: 'Help', iconBg: '#FFF1F2' },
  ];

  useEffect(() => { loadData(); }, []);
  useEffect(() => {
    const unsub = navigation.addListener('focus', loadData);
    return unsub;
  }, [navigation]);

  const loadData = async () => {
    const storedProfile = await StorageService.getProfile();
    const storedAddresses = await StorageService.getAddresses();
    if (!storedProfile) {
      const def: UserProfile = {
        id: 'user_1',
        name: 'Jaswanth',
        email: 'jaswanth@email.com',
        phone: '+91 8883254695',
        createdAt: new Date().toISOString(),
      };
      await StorageService.saveProfile(def);
      setProfile(def);
    } else {
      setProfile(storedProfile);
    }
    setAddresses(storedAddresses);
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: () => navigation.replace('Login') },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ── Header ── */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>My Profile</Text>
        </View>

        {/* ── User Card ── */}
        <View style={styles.userCard}>
          <View style={styles.avatarWrap}>
            <Text style={styles.avatarText}>
              {profile?.name?.charAt(0)?.toUpperCase() ?? 'J'}
            </Text>
            <View style={styles.avatarBadge}>
              <Feather name="star" size={10} color="#FFFFFF" />
            </View>
          </View>

          <View style={styles.userInfo}>
            <Text style={styles.userName}>{profile?.name ?? 'User'}</Text>
            <Text style={styles.userPhone}>{profile?.phone ?? '—'}</Text>
            <Text style={styles.userEmail} numberOfLines={1}>{profile?.email ?? '—'}</Text>
          </View>

          <TouchableOpacity
            style={styles.editIconBtn}
            onPress={() => navigation.navigate('EditProfile')}
          >
            <Feather name="edit-2" size={16} color={PRIMARY_COLOR} />
          </TouchableOpacity>
        </View>

        {/* ── Quick Stats ── */}
        <View style={styles.statsRow}>
          {[
            { label: 'Orders', value: orders.length, icon: 'package' },
            { label: 'Addresses', value: addresses.length, icon: 'map-pin' },
            { label: 'Savings', value: '₹0', icon: 'tag' },
          ].map(stat => (
            <View key={stat.label} style={styles.statCard}>
              <Feather name={stat.icon as any} size={18} color={PRIMARY_COLOR} />
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* ── Saved Address Preview ── */}
        {addresses.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Saved Addresses</Text>
              <TouchableOpacity onPress={() => navigation.navigate('ManageAddresses')}>
                <Text style={styles.sectionAction}>View all</Text>
              </TouchableOpacity>
            </View>
            {addresses.slice(0, 1).map(addr => (
              <View key={addr.id} style={styles.addressCard}>
                <View style={styles.addressIcon}>
                  <MaterialIcons
                    name={addr.type === 'home' ? 'home' : addr.type === 'work' ? 'business' : 'location-on'}
                    size={18}
                    color={PRIMARY_COLOR}
                  />
                </View>
                <View style={styles.addressBody}>
                  <Text style={styles.addressType}>
                    {addr.type.toUpperCase()}
                    {addr.isDefault ? '  ·  Default' : ''}
                  </Text>
                  <Text style={styles.addressText} numberOfLines={1}>{addr.fullAddress}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* ── Menu Items ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.menuCard}>
            {menuItems.map((item, idx) => (
              <TouchableOpacity
                key={item.id}
                style={[styles.menuItem, idx !== menuItems.length - 1 && styles.menuItemBorder]}
                onPress={() => navigation.navigate(item.action)}
                activeOpacity={0.75}
              >
                <View style={[styles.menuIconBox, { backgroundColor: item.iconBg }]}>
                  <Feather name={item.icon as any} size={17} color="#374151" />
                </View>
                <View style={styles.menuText}>
                  <Text style={styles.menuLabel}>{item.label}</Text>
                  <Text style={styles.menuSub}>{item.sublabel}</Text>
                </View>
                <Feather name="chevron-right" size={17} color="#D1D5DB" />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── Logout ── */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
          <Feather name="log-out" size={18} color="#EF4444" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerLogo}>Kaikari Xpress</Text>
          <Text style={styles.footerSub}>v2.0.0 · Fresh to your door 🌿</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  headerTitle: { color: '#111827', fontSize: 22, fontWeight: '900' },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    margin: 14,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
    gap: 14,
  },
  avatarWrap: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: PRIMARY_COLOR,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarText: { color: '#fff', fontSize: 24, fontWeight: '900' },
  avatarBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  userInfo: { flex: 1 },
  userName: { color: '#111827', fontSize: 16, fontWeight: '800' },
  userPhone: { color: '#6B7280', fontSize: 12, marginTop: 3, fontWeight: '500' },
  userEmail: { color: '#9CA3AF', fontSize: 11, marginTop: 2 },
  editIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: 14,
    marginBottom: 14,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  statValue: { color: '#111827', fontSize: 18, fontWeight: '900', marginTop: 6 },
  statLabel: { color: '#9CA3AF', fontSize: 11, fontWeight: '600', marginTop: 2 },
  section: { paddingHorizontal: 14, marginBottom: 14 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: { color: '#111827', fontSize: 15, fontWeight: '800' },
  sectionAction: { color: PRIMARY_COLOR, fontSize: 12, fontWeight: '700' },
  addressCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  addressIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addressBody: { flex: 1 },
  addressType: { color: '#111827', fontSize: 12, fontWeight: '800' },
  addressText: { color: '#6B7280', fontSize: 12, marginTop: 2 },
  menuCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: '#F9FAFB' },
  menuIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuText: { flex: 1 },
  menuLabel: { color: '#111827', fontSize: 14, fontWeight: '700' },
  menuSub: { color: '#9CA3AF', fontSize: 11, marginTop: 2 },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF1F2',
    borderRadius: 16,
    paddingVertical: 14,
    marginHorizontal: 14,
    marginBottom: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: '#FECDD3',
  },
  logoutText: { color: '#EF4444', fontSize: 15, fontWeight: '800' },
  footer: { alignItems: 'center', paddingVertical: 20, paddingBottom: 40 },
  footerLogo: { color: PRIMARY_COLOR, fontSize: 16, fontWeight: '900' },
  footerSub: { color: '#9CA3AF', fontSize: 11, marginTop: 4 },
});

export default ProfileScreen;
