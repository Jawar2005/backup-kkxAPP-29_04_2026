import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Keyboard,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { PRIMARY_COLOR } from '../constants';
import { formatCurrency, getBestPriceFloor } from '../utils/shopHelpers';

type BestPriceModalProps = {
  visible: boolean;
  onClose: () => void;
  item: any;
  onSubmit: (requestedPrice: number, note?: string) => void;
};

export const BestPriceModal = ({
  visible,
  onClose,
  item,
  onSubmit,
}: BestPriceModalProps) => {
  const basePrice = Number(item?.baseUnitPrice ?? item?.unitPrice ?? item?.price ?? 0);
  const floorPrice = getBestPriceFloor(basePrice);
  const suggestedPrice = Math.max(floorPrice, basePrice - 2);

  const [priceText, setPriceText] = useState(String(suggestedPrice));
  const [note, setNote] = useState('');
  const [result, setResult] = useState<'idle' | 'accepted' | 'rejected'>('idle');
  const [resultMsg, setResultMsg] = useState('');
  const [approvedPrice, setApprovedPrice] = useState(0);

  const slideAnim = useRef(new Animated.Value(0)).current;
  const resultScale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setPriceText(String(suggestedPrice));
      setNote('');
      setResult('idle');
      setResultMsg('');
      setApprovedPrice(0);
      resultScale.setValue(0);

      Animated.spring(slideAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 65,
        friction: 10,
      }).start();
    } else {
      slideAnim.setValue(0);
    }
  }, [visible, suggestedPrice, slideAnim, resultScale]);

  const handleSubmit = () => {
    Keyboard.dismiss();
    const requested = Math.max(1, Math.round(Number(priceText) || 0));

    if (requested >= basePrice) {
      setResult('rejected');
      setResultMsg('Price must be lower than the current price.');
      animateResult();
      return;
    }

    // Auto-accept if within ₹2 of floor price
    if (requested >= floorPrice) {
      setResult('accepted');
      setApprovedPrice(requested);
      setResultMsg(`Great! Your price of ${formatCurrency(requested)} is accepted! 🎉`);
      animateResult();
      // Actually submit
      setTimeout(() => {
        onSubmit(requested, note.trim() || undefined);
      }, 1200);
    } else {
      // Rejected — too low
      setResult('rejected');
      setResultMsg(
        `Sorry, ${formatCurrency(requested)} is too low. The best we can offer is ${formatCurrency(floorPrice)}.`
      );
      animateResult();
    }
  };

  const handleAcceptCounterOffer = () => {
    setResult('accepted');
    setApprovedPrice(floorPrice);
    setResultMsg(`Counter offer of ${formatCurrency(floorPrice)} accepted! 🎉`);
    animateResult();
    setTimeout(() => {
      onSubmit(floorPrice, note.trim() || undefined);
    }, 1200);
  };

  const animateResult = () => {
    Animated.spring(resultScale, {
      toValue: 1,
      useNativeDriver: true,
      tension: 100,
      friction: 8,
    }).start();
  };

  const requestedNum = Math.round(Number(priceText) || 0);
  const isValidPrice = requestedNum > 0 && requestedNum < basePrice;
  const savingsAmount = basePrice - requestedNum;

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Animated.View
          style={[
            styles.sheet,
            {
              transform: [
                {
                  translateY: slideAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [400, 0],
                  }),
                },
              ],
            },
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.headerIcon}>
                <Feather name="tag" size={18} color={PRIMARY_COLOR} />
              </View>
              <View>
                <Text style={styles.headerTitle}>Ask for Your Best Price</Text>
                <Text style={styles.headerSub}>{item?.name ?? 'Item'}</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Feather name="x" size={18} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {result === 'idle' ? (
            /* ── Input Form ── */
            <View style={styles.content}>
              {/* Current price */}
              <View style={styles.currentPriceRow}>
                <Text style={styles.currentPriceLabel}>Current Price</Text>
                <Text style={styles.currentPriceValue}>{formatCurrency(basePrice)}</Text>
              </View>

              {/* Price input */}
              <Text style={styles.inputLabel}>Your Best Price</Text>
              <View style={styles.priceInputRow}>
                <Text style={styles.rupeeSign}>₹</Text>
                <TextInput
                  value={priceText}
                  onChangeText={(t) => setPriceText(t.replace(/[^0-9]/g, ''))}
                  style={styles.priceInput}
                  keyboardType="number-pad"
                  placeholder="Enter price"
                  placeholderTextColor="#D1D5DB"
                  maxLength={6}
                />
                {isValidPrice && (
                  <View style={styles.savingsBadge}>
                    <Text style={styles.savingsText}>Save {formatCurrency(savingsAmount)}</Text>
                  </View>
                )}
              </View>

              {/* Price hint */}
              <Text style={styles.priceHint}>
                💡 Tip: Prices within ₹2 discount are usually accepted instantly
              </Text>

              {/* Note input */}
              <Text style={styles.inputLabel}>Note for Shop Owner (Optional)</Text>
              <TextInput
                value={note}
                onChangeText={setNote}
                style={styles.noteInput}
                placeholder="E.g. Regular customer, bulk order..."
                placeholderTextColor="#D1D5DB"
                multiline
                maxLength={150}
                numberOfLines={2}
              />

              {/* Submit */}
              <TouchableOpacity
                style={[styles.submitBtn, !isValidPrice && styles.submitBtnDisabled]}
                onPress={handleSubmit}
                disabled={!isValidPrice}
                activeOpacity={0.88}
              >
                <Feather name="send" size={16} color="#fff" />
                <Text style={styles.submitText}>Request Best Price</Text>
              </TouchableOpacity>
            </View>
          ) : (
            /* ── Result ── */
            <Animated.View
              style={[
                styles.resultContainer,
                { transform: [{ scale: resultScale }] },
              ]}
            >
              <View
                style={[
                  styles.resultIcon,
                  result === 'accepted' ? styles.resultIconAccepted : styles.resultIconRejected,
                ]}
              >
                <Feather
                  name={result === 'accepted' ? 'check' : 'x'}
                  size={32}
                  color="#fff"
                />
              </View>
              <Text style={styles.resultTitle}>
                {result === 'accepted' ? 'Price Accepted!' : 'Price Too Low'}
              </Text>
              <Text style={styles.resultMsg}>{resultMsg}</Text>

              {result === 'rejected' && (
                <View style={styles.counterOfferSection}>
                  <Text style={styles.counterOfferLabel}>Counter Offer</Text>
                  <Text style={styles.counterOfferPrice}>{formatCurrency(floorPrice)}</Text>
                  <TouchableOpacity
                    style={styles.acceptCounterBtn}
                    onPress={handleAcceptCounterOffer}
                    activeOpacity={0.88}
                  >
                    <Feather name="check" size={16} color="#fff" />
                    <Text style={styles.acceptCounterText}>Accept {formatCurrency(floorPrice)}</Text>
                  </TouchableOpacity>
                </View>
              )}

              <TouchableOpacity style={styles.doneBtn} onPress={onClose}>
                <Text style={styles.doneText}>
                  {result === 'accepted' ? 'Done' : 'Close'}
                </Text>
              </TouchableOpacity>
            </Animated.View>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '800',
  },
  headerSub: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 1,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 20,
  },
  currentPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 14,
    marginBottom: 20,
  },
  currentPriceLabel: {
    color: '#6B7280',
    fontSize: 13,
    fontWeight: '600',
  },
  currentPriceValue: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '900',
  },
  inputLabel: {
    color: '#374151',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  priceInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: PRIMARY_COLOR,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 52,
    backgroundColor: '#F0FDF4',
    marginBottom: 8,
    gap: 4,
  },
  rupeeSign: {
    color: PRIMARY_COLOR,
    fontSize: 20,
    fontWeight: '900',
  },
  priceInput: {
    flex: 1,
    fontSize: 22,
    fontWeight: '900',
    color: '#111827',
    paddingVertical: 0,
  },
  savingsBadge: {
    backgroundColor: '#DCFCE7',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  savingsText: {
    color: '#15803D',
    fontSize: 11,
    fontWeight: '800',
  },
  priceHint: {
    color: '#9CA3AF',
    fontSize: 11,
    fontWeight: '500',
    marginBottom: 18,
    lineHeight: 16,
  },
  noteInput: {
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 13,
    color: '#111827',
    backgroundColor: '#FAFAFA',
    marginBottom: 20,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: PRIMARY_COLOR,
    borderRadius: 14,
    paddingVertical: 16,
  },
  submitBtnDisabled: {
    backgroundColor: '#D1D5DB',
  },
  submitText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '800',
  },
  /* Result */
  resultContainer: {
    padding: 30,
    alignItems: 'center',
  },
  resultIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  resultIconAccepted: {
    backgroundColor: PRIMARY_COLOR,
  },
  resultIconRejected: {
    backgroundColor: '#F43F5E',
  },
  resultTitle: {
    color: '#111827',
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 8,
  },
  resultMsg: {
    color: '#6B7280',
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  counterOfferSection: {
    alignItems: 'center',
    backgroundColor: '#FFF7ED',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    marginBottom: 16,
  },
  counterOfferLabel: {
    color: '#92400E',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  counterOfferPrice: {
    color: '#111827',
    fontSize: 28,
    fontWeight: '900',
    marginBottom: 14,
  },
  acceptCounterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: PRIMARY_COLOR,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  acceptCounterText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '800',
  },
  doneBtn: {
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 32,
    paddingVertical: 12,
  },
  doneText: {
    color: '#374151',
    fontSize: 14,
    fontWeight: '700',
  },
});
