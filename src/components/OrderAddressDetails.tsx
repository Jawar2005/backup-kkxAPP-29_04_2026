import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import { useFocusEffect } from '@react-navigation/native';
import StorageService, { Address } from '../services/StorageService';
import AddressEditorModal from './AddressEditorModal';
import { PRIMARY_COLOR } from '../constants';

const OrederAddressDetails = ({ navigation }: any) => {
  const [_addresses, _setAddresses] = useState<Address[]>([]);
  const [isEditorVisible, setIsEditorVisible] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

  const loadAddresses = async () => {
    const data = await StorageService.getAddresses();
    _setAddresses(data);
  };

  useFocusEffect(
    useCallback(() => {
      loadAddresses();
    }, [])
  );

  const handleAddAddress = () => {
    setEditingAddress(null);
    setIsEditorVisible(true);
  };

  


 

  const handleSaveAddress = async (address: Address) => {
    if (address.id) {
      await StorageService.updateAddress(address.id, address);
    } else {
      await StorageService.addAddress(address);
    }
    loadAddresses();
  };


  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Feather name="arrow-left" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Addresses</Text>
        <TouchableOpacity onPress={handleAddAddress}>
          <Text style={styles.addBtnText}>+ ADD NEW</Text>
        </TouchableOpacity>
      </View>

      

      <AddressEditorModal
        visible={isEditorVisible}
        address={editingAddress}
        onClose={() => setIsEditorVisible(false)}
        onSave={handleSaveAddress}
      />
    </SafeAreaView>
  );
};

export default OrederAddressDetails;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#111827' },
  addBtnText: { fontSize: 14, fontWeight: '700', color: PRIMARY_COLOR },
  listContent: { padding: 16 },
  addressCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  defaultCard: { borderColor: PRIMARY_COLOR, borderWidth: 1.5 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  typeTag: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ECFDF3', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  typeText: { fontSize: 11, fontWeight: '700', color: '#166534', marginLeft: 4 },
  defaultBadge: { backgroundColor: '#EFF6FF', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  defaultText: { fontSize: 10, fontWeight: '700', color: '#1D4ED8' },
  addressText: { fontSize: 15, fontWeight: '600', color: '#374151', lineHeight: 22, marginBottom: 4 },
  cityText: { fontSize: 13, color: '#6B7280', marginBottom: 16 },
  actionsRow: { flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#F3F4F6', paddingTop: 12 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12 },
  actionText: { fontSize: 13, fontWeight: '600', color: '#4B5563', marginLeft: 6 },
  divider: { width: 1, height: 16, backgroundColor: '#E5E7EB' },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 100 },
  emptyText: { fontSize: 18, fontWeight: '600', color: '#374151', marginTop: 16 },
  emptySubText: { fontSize: 14, color: '#9CA3AF', marginTop: 8 },
});
