import React, { useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useCart } from '../store/CartContext';
import { PRIMARY_COLOR } from '../constants';
import { getCartItemKey } from '../utils/shopHelpers';

type AddButtonProps = {
  item: any;
  showCounter?: boolean;
  size?: 'sm' | 'md';
};

export const AddButton = ({ item, showCounter = true, size = 'md' }: AddButtonProps) => {
  const { addToCart, getItemCount, updateQuantity } = useCart();
  const bounceAnim = useRef(new Animated.Value(1)).current;

  const resolvedProductId = Number(item?.productId ?? item?.id ?? 0);
  const resolvedSize = item?.selectedSize ?? null;
  const cartItemId =
    typeof item?.id === 'string' ? item.id : getCartItemKey(resolvedProductId, resolvedSize);
  const count = getItemCount(resolvedProductId, resolvedSize);

  const bounce = () => {
    Animated.sequence([
      Animated.spring(bounceAnim, { toValue: 0.88, useNativeDriver: true, tension: 300, friction: 8 }),
      Animated.spring(bounceAnim, { toValue: 1, useNativeDriver: true, tension: 300, friction: 8 }),
    ]).start();
  };

  const handleAdd = () => {
    bounce();
    addToCart({
      ...item,
      id: resolvedProductId,
      productId: resolvedProductId,
      selectedSize: resolvedSize,
      unitPrice: Number(item?.unitPrice ?? item?.price ?? 0),
      baseUnitPrice: Number(item?.baseUnitPrice ?? item?.unitPrice ?? item?.price ?? 0),
    });
  };

  const isSmall = size === 'sm';

  if (count === 0 || !showCounter) {
    return (
      <Animated.View style={{ transform: [{ scale: bounceAnim }] }}>
        <TouchableOpacity
          style={[styles.addButton, isSmall && styles.addButtonSm]}
          onPress={handleAdd}
          activeOpacity={0.85}
        >
          <Feather name="plus" size={isSmall ? 12 : 14} color={PRIMARY_COLOR} />
          <Text style={[styles.addText, isSmall && styles.addTextSm]}>ADD</Text>
        </TouchableOpacity>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={[styles.counter, isSmall && styles.counterSm, { transform: [{ scale: bounceAnim }] }]}>
      <TouchableOpacity
        onPress={() => {
          bounce();
          updateQuantity(cartItemId, 'decrease');
        }}
        style={[styles.counterBtn, isSmall && styles.counterBtnSm]}
        activeOpacity={0.85}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Feather name={count === 1 ? 'trash-2' : 'minus'} size={isSmall ? 11 : 13} color="#fff" />
      </TouchableOpacity>

      <Text style={[styles.countText, isSmall && styles.countTextSm]}>{count}</Text>

      <TouchableOpacity
        onPress={() => {
          bounce();
          updateQuantity(cartItemId, 'increase');
        }}
        style={[styles.counterBtn, isSmall && styles.counterBtnSm]}
        activeOpacity={0.85}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Feather name="plus" size={isSmall ? 11 : 13} color="#fff" />
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderWidth: 1.5,
    borderColor: PRIMARY_COLOR,
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 14,
    backgroundColor: '#FFFF',
    minWidth: 72,
  },
  addButtonSm: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    minWidth: 58,
    borderRadius: 8,
  },
  addText: {
    color: PRIMARY_COLOR,
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  addTextSm: {
    fontSize: 11,
  },
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: PRIMARY_COLOR,
    borderRadius: 10,
    width: 96,
    paddingHorizontal: 4,
    paddingVertical: 5,
  },
  counterSm: {
    width: 78,
    borderRadius: 8,
    paddingVertical: 3,
  },
  counterBtn: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  counterBtnSm: {
    width: 22,
    height: 22,
    borderRadius: 6,
  },
  countText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '900',
    minWidth: 22,
    textAlign: 'center',
  },
  countTextSm: {
    fontSize: 12,
    minWidth: 18,
  },
});
