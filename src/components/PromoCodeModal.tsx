/**
 * Promo Code Selection Modal Component
 * Allows users to apply promo codes with validation
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, FlatList, TextInput } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useCart } from '../store/CartContext';
import { PROMO_CODES_DB } from '../services/PromoCodeManager';
import { PRIMARY_COLOR } from '../constants';

interface PromoCodeModalProps {
  visible: boolean;
  onClose: () => void;
  cartTotal: number;
}

const PromoCodeModal: React.FC<PromoCodeModalProps> = ({ visible, onClose, cartTotal }) => {
  const { appliedPromo, applyPromoCode, removePromo, error } = useCart();
  const [manualCode, setManualCode] = useState('');

  const handleApplyCode = (code: string) => {
    if (!code.trim()) {
      return;
    }
    applyPromoCode(code);
    setManualCode('');
  };

  const handleQuickApply = (code: string) => {
    applyPromoCode(code);
  };

  const availableCodes = PROMO_CODES_DB.filter(
    (promo) => !promo.minAmount || cartTotal >= promo.minAmount
  );

  const unavailableCodes = PROMO_CODES_DB.filter(
    (promo) => promo.minAmount && cartTotal < promo.minAmount
  );

  const renderPromoItem = (promo: any) => {
    const isApplied = appliedPromo?.promoCode?.code === promo.code;
    const isAvailable = !(promo.minAmount && cartTotal < promo.minAmount);

    return (
      <TouchableOpacity
        style={[
          styles.promoItem,
          isApplied && styles.promoItemActive,
          !isAvailable && styles.promoItemDisabled,
        ]}
        onPress={() => {
          if (isApplied) {
            removePromo();
          } else if (isAvailable) {
            handleQuickApply(promo.code);
          }
        }}
        disabled={!isAvailable}
      >
        <View style={styles.promoInfo}>
          <Text style={[styles.promoCode, isApplied && styles.promoCodeActive]}>
            {promo.code}
          </Text>
          <Text style={[styles.promoDesc, isApplied && styles.promoDescActive]}>
            {promo.description}
          </Text>
          {promo.minAmount && (
            <Text style={styles.promoMin}>Min ₹{promo.minAmount}</Text>
          )}
        </View>
        <View style={[styles.promoCheck, isApplied && styles.promoCheckActive]}>
          {isApplied ? (
            <Feather name="check" size={18} color="#fff" />
          ) : (
            <Feather name="chevron-right" size={18} color="#D1D5DB" />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Apply Promo Code</Text>
            <TouchableOpacity onPress={onClose}>
              <Feather name="x" size={24} color="#111" />
            </TouchableOpacity>
          </View>

          {/* Manual Input */}
          <View style={styles.manualSection}>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Enter promo code"
                placeholderTextColor="#9CA3AF"
                value={manualCode}
                onChangeText={setManualCode}
                autoCapitalize="characters"
              />
              <TouchableOpacity
                style={styles.applyBtn}
                onPress={() => handleApplyCode(manualCode)}
              >
                <Text style={styles.applyBtnText}>Apply</Text>
              </TouchableOpacity>
            </View>
            {error && <Text style={styles.errorText}>{error}</Text>}
            {appliedPromo?.isValid && (
              <Text style={styles.successText}>{appliedPromo.message}</Text>
            )}
          </View>

          {/* Available Codes */}
          {availableCodes.length > 0 && (
            <View style={styles.listSection}>
              <Text style={styles.listTitle}>Available Offers</Text>
              <FlatList
                data={availableCodes}
                renderItem={({ item }) => renderPromoItem(item)}
                keyExtractor={(item) => item.code}
                scrollEnabled={false}
              />
            </View>
          )}

          {/* Unavailable Codes */}
          {unavailableCodes.length > 0 && (
            <View style={styles.listSection}>
              <Text style={styles.listTitle}>Unlock More Offers</Text>
              <FlatList
                data={unavailableCodes}
                renderItem={({ item }) => renderPromoItem(item)}
                keyExtractor={(item) => item.code}
                scrollEnabled={false}
              />
            </View>
          )}

          {/* Close Button */}
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeBtnText}>Done</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default PromoCodeModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 20,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  manualSection: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  inputContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#111827',
  },
  applyBtn: {
    backgroundColor: PRIMARY_COLOR,
    paddingHorizontal: 16,
    borderRadius: 8,
    justifyContent: 'center',
  },
  applyBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 12,
    marginTop: 8,
  },
  successText: {
    color: '#22C55E',
    fontSize: 12,
    marginTop: 8,
    fontWeight: '600',
  },
  listSection: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  listTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 8,
  },
  promoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  promoItemActive: {
    backgroundColor: '#ECFDF5',
    borderColor: PRIMARY_COLOR,
  },
  promoItemDisabled: {
    opacity: 0.5,
  },
  promoInfo: {
    flex: 1,
  },
  promoCode: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
  },
  promoCodeActive: {
    color: PRIMARY_COLOR,
  },
  promoDesc: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  promoDescActive: {
    color: '#047857',
  },
  promoMin: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 4,
  },
  promoCheck: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  promoCheckActive: {
    backgroundColor: PRIMARY_COLOR,
    borderColor: PRIMARY_COLOR,
  },
  closeBtn: {
    backgroundColor: PRIMARY_COLOR,
    marginHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  closeBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
});
