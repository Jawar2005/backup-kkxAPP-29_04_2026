import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { AddButton } from './AddButton';
import { formatCurrency } from '../utils/shopHelpers';
import { PRIMARY_COLOR } from '../constants';

type CartItemCardProps = {
  item: any;
  onPress: () => void;
  onRemove: () => void;
  onAskBestPrice?: () => void;
  onClearBestPrice?: () => void;
};

export const CartItemCard = ({
  item,
  onPress,
  onRemove,
  onAskBestPrice,
  onClearBestPrice,
}: CartItemCardProps) => {
  const lineTotal = item.unitPrice * item.quantity;
  const hasDiscount = item.oldPrice && item.oldPrice > item.unitPrice;
  const hasBestPrice = !!item.bestPriceRequest;
  const basePrice = item.baseUnitPrice ?? item.unitPrice;

  return (
    <View style={styles.wrapper}>
      <TouchableOpacity activeOpacity={0.85} style={styles.mainRow} onPress={onPress}>
        {/* Product image */}
        <View style={styles.imageWrap}>
          <Image source={{ uri: item.image }} style={styles.image} />
        </View>

        {/* Details column */}
        <View style={styles.details}>
          <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
          <Text style={styles.meta}>{item.selectedSize ?? item.weight}</Text>

          {/* Price row */}
          <View style={styles.priceRow}>
            {hasDiscount && (
              <Text style={styles.oldPrice}>{formatCurrency(item.oldPrice)}</Text>
            )}
            <Text style={styles.lineTotal}>{formatCurrency(lineTotal)}</Text>
          </View>

          {/* Best price badge or ask button */}
          {hasBestPrice ? (
            <View style={styles.bestPriceApplied}>
              <View style={styles.bestPriceBadge}>
                <Feather name="check-circle" size={12} color="#15803D" />
                <Text style={styles.bestPriceText}>
                  Best price: {formatCurrency(item.bestPriceRequest.approvedPrice)}
                </Text>
              </View>
              {onClearBestPrice && (
                <TouchableOpacity
                  onPress={onClearBestPrice}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text style={styles.clearBestPrice}>Clear</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            onAskBestPrice && basePrice > 5 && (
              <TouchableOpacity
                style={styles.askBestPriceBtn}
                onPress={onAskBestPrice}
                activeOpacity={0.85}
              >
                <Feather name="tag" size={11} color={PRIMARY_COLOR} />
                <Text style={styles.askBestPriceText}>Ask for best price</Text>
              </TouchableOpacity>
            )
          )}
        </View>

        {/* Quantity stepper — right aligned */}
        <View style={styles.stepperWrap}>
          <AddButton item={item} showCounter size="sm" />
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  imageWrap: {
    width: 60,
    height: 60,
    borderRadius: 10,
    backgroundColor: '#F5F5F5',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  details: {
    flex: 1,
    justifyContent: 'center',
  },
  name: {
    color: '#111827',
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  meta: {
    color: '#9CA3AF',
    fontSize: 11,
    marginTop: 2,
    fontWeight: '500',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  lineTotal: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '800',
  },
  oldPrice: {
    color: '#9CA3AF',
    fontSize: 12,
    textDecorationLine: 'line-through',
    fontWeight: '500',
  },
  stepperWrap: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  /* Best price styles */
  bestPriceApplied: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  bestPriceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  bestPriceText: {
    color: '#15803D',
    fontSize: 10,
    fontWeight: '700',
  },
  clearBestPrice: {
    color: '#F43F5E',
    fontSize: 10,
    fontWeight: '700',
  },
  askBestPriceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  askBestPriceText: {
    color: PRIMARY_COLOR,
    fontSize: 11,
    fontWeight: '700',
  },
});
