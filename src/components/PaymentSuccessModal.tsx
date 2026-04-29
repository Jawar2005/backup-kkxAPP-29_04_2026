// components/PaymentSuccessModal.tsx

import React, { useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Animated,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Feather from 'react-native-vector-icons/Feather';

const PRIMARY_COLOR = '#22C55E';

interface PaymentSuccessModalProps {
  visible: boolean;
  isSuccess: boolean;
  orderNumber?: string;
  totalAmount?: number;
  onContinueShopping: () => void;
  onTrackOrder: () => void;
  onClose: () => void;
}

const PaymentSuccessModal = ({
  visible,
  isSuccess,
  orderNumber,
  totalAmount,
  onContinueShopping,
  onTrackOrder,
  onClose,
}: PaymentSuccessModalProps) => {
  const scaleAnim = useMemo(() => new Animated.Value(0), []);
  const checkScale = useMemo(() => new Animated.Value(0), []);

  useEffect(() => {
    if (visible) {
      Animated.sequence([
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          tension: 120,
          friction: 8,
        }),
        Animated.spring(checkScale, {
          toValue: 1,
          useNativeDriver: true,
          tension: 200,
          friction: 6,
        }),
      ]).start();
    } else {
      scaleAnim.setValue(0);
      checkScale.setValue(0);
    }
  }, [visible, scaleAnim, checkScale]);

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <Animated.View
          style={[
            styles.modal,
            { transform: [{ scale: scaleAnim }] },
          ]}
        >
          {/* Icon */}
          <Animated.View
            style={[
              styles.iconContainer,
              isSuccess ? styles.successBg : styles.errorBg,
              { transform: [{ scale: checkScale }] },
            ]}
          >
            {isSuccess ? (
              <View style={styles.checkCircle}>
                <Feather name="check" size={36} color="#FFFFFF" />
              </View>
            ) : (
              <MaterialIcons
                name="error-outline"
                size={60}
                color="#EF4444"
              />
            )}
          </Animated.View>

          {/* Title */}
          <Text style={styles.title}>
            {isSuccess ? 'Order Placed! 🎉' : 'Payment Failed'}
          </Text>

          {/* Message */}
          <Text style={styles.message}>
            {isSuccess
              ? 'Your order has been placed successfully.\nSit back while we prepare your delivery!'
              : 'Something went wrong with your payment. Please try again.'}
          </Text>

          {/* Order Details */}
          {isSuccess && (
            <View style={styles.detailsBox}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Order Number</Text>
                <Text style={styles.detailValue}>{orderNumber}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Total Amount</Text>
                <Text style={styles.detailValue}>₹{totalAmount?.toFixed(2)}</Text>
              </View>
            </View>
          )}

          {/* Action Buttons — FIX: separate handlers for each action */}
          <View style={styles.buttonGroup}>
            {isSuccess ? (
              <>
                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={onTrackOrder}
                >
                  <MaterialIcons name="local-shipping" size={20} color="#ffffff" />
                  <Text style={styles.primaryButtonText}>Track Order</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.secondaryButton}
                  onPress={onContinueShopping}
                >
                  <Text style={styles.secondaryButtonText}>Continue Shopping</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={onClose}
                >
                  <MaterialIcons name="refresh" size={20} color="#ffffff" />
                  <Text style={styles.primaryButtonText}>Retry Payment</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.secondaryButton}
                  onPress={onClose}
                >
                  <Text style={styles.secondaryButtonText}>Go Back</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default PaymentSuccessModal;

const styles = StyleSheet.create({
  successBg: {
    backgroundColor: '#ECFDF3',
  },
  errorBg: {
    backgroundColor: '#FEF2F2',
  },
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  modal: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 28,
    alignItems: 'center',
    width: '100%',
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  checkCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: PRIMARY_COLOR,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 10,
    textAlign: 'center',
  },
  message: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 20,
  },
  detailsBox: {
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 16,
    width: '100%',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  detailLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '800',
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 4,
  },
  buttonGroup: {
    gap: 10,
    width: '100%',
  },
  primaryButton: {
    backgroundColor: PRIMARY_COLOR,
    borderRadius: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryButton: {
    backgroundColor: '#F3F4F6',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#4B5563',
    fontSize: 15,
    fontWeight: '700',
  },
});
