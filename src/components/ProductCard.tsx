import React, { useRef } from 'react';
import {
  Animated,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useCart } from '../store/CartContext';
import { PRIMARY_COLOR } from '../constants';
import { getCartItemKey } from '../utils/shopHelpers';

type ProductCardProps = {
  item: any;
  onPress: () => void;
  cardWidth?: number;
};

const OverlayAdd = ({ item }: { item: any }) => {
  const { addToCart, getItemCount, updateQuantity } = useCart();
  const bounce = useRef(new Animated.Value(1)).current;

  const productId = Number(item?.id ?? item?.productId ?? 0);
  const selectedSize = item?.selectedSize ?? null;
  const cartKey =
    typeof item?.id === 'string' ? item.id : getCartItemKey(productId, selectedSize);
  const count = getItemCount(productId, selectedSize);

  const pop = () =>
    Animated.sequence([
      Animated.spring(bounce, {
        toValue: 0.82,
        useNativeDriver: true,
        tension: 280,
        friction: 7,
      }),
      Animated.spring(bounce, {
        toValue: 1,
        useNativeDriver: true,
        tension: 280,
        friction: 7,
      }),
    ]).start();

  const handleAdd = () => {
    pop();
    addToCart({
      id: productId,
      productId,
      name: item?.name ?? '',
      image: item?.image ?? '',
      weight: item?.weight ?? '1 pack',
      price: Number(item?.price ?? 0),
      unitPrice: Number(item?.unitPrice ?? item?.price ?? 0),
      baseUnitPrice: Number(item?.baseUnitPrice ?? item?.unitPrice ?? item?.price ?? 0),
      oldPrice: item?.oldPrice ? Number(item.oldPrice) : undefined,
      quantity: 1,
      selectedSize,
      deliveryTime: item?.deliveryTime ?? '12 mins',
      category: item?.category ?? '',
    });
  };

  if (count === 0) {
    return (
      <Animated.View style={[overlayStyles.wrap, { transform: [{ scale: bounce }] }]}>
        <TouchableOpacity onPress={handleAdd} activeOpacity={0.85} style={overlayStyles.addBtn}>
          <Text style={overlayStyles.addText}>ADD</Text>
        </TouchableOpacity>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={[overlayStyles.wrap, { transform: [{ scale: bounce }] }]}>
      <View style={overlayStyles.stepper}>
        <TouchableOpacity
          onPress={() => {
            pop();
            updateQuantity(cartKey, 'decrease');
          }}
          style={overlayStyles.stepBtn}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        >
          <Text style={overlayStyles.stepBtnTxt}>−</Text>
        </TouchableOpacity>
        <Text style={overlayStyles.stepCount}>{count}</Text>
        <TouchableOpacity
          onPress={() => {
            pop();
            updateQuantity(cartKey, 'increase');
          }}
          style={overlayStyles.stepBtn}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        >
          <Text style={overlayStyles.stepBtnTxt}>+</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

const overlayStyles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    right: 8,
    bottom: 8,
  },
  addBtn: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: PRIMARY_COLOR,
    minWidth: 72,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  addText: {
    color: PRIMARY_COLOR,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PRIMARY_COLOR,
    borderRadius: 8,
    paddingHorizontal: 2,
    paddingVertical: 2,
    gap: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },
  stepBtn: {
    width: 28,
    height: 28,
    borderRadius: 7,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnTxt: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  stepCount: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    minWidth: 22,
    textAlign: 'center',
  },
});

export const ProductCard = ({ item, onPress, cardWidth }: ProductCardProps) => {
  const scale = useRef(new Animated.Value(1)).current;

  if (!item) {
    return null;
  }

  const price = Number(item.price ?? item.unitPrice ?? 0);
  const oldPrice = item.oldPrice ? Number(item.oldPrice) : 0;
  const rupeesOff = oldPrice > price ? oldPrice - price : 0;

  return (
    <Animated.View
      style={[
        styles.card,
        cardWidth ? { width: cardWidth } : styles.fullWidthCard,
        { transform: [{ scale }] },
      ]}
    >
      <Pressable
        onPress={onPress}
        onPressIn={() =>
          Animated.spring(scale, {
            toValue: 0.97,
            useNativeDriver: true,
            tension: 200,
            friction: 10,
          }).start()
        }
        onPressOut={() =>
          Animated.spring(scale, {
            toValue: 1,
            useNativeDriver: true,
            tension: 200,
            friction: 10,
          }).start()
        }
      >
        {/* Image area — edge-to-edge, no card padding */}
        <View style={styles.imgBox}>
          <Image source={{ uri: item.image }} style={styles.img} />
          <OverlayAdd item={item} />
        </View>

        {/* Info area below image */}
        <View style={styles.info}>
          {/* Price row */}
          <View style={styles.priceRow}>
            <View style={styles.pricePill}>
              <Text style={styles.priceText}>₹{price}</Text>
            </View>
            {oldPrice > price && <Text style={styles.oldPrice}>₹{oldPrice}</Text>}
          </View>

          {/* Discount label + dashed separator */}
          {rupeesOff > 0 && <Text style={styles.offLabel}>₹{rupeesOff} OFF</Text>}
          {rupeesOff > 0 && <View style={styles.dashedLine} />}

          {/* Product name */}
          <Text style={styles.name} numberOfLines={2}>
            {item.name}
          </Text>

          {/* Weight */}
          <Text style={styles.weight} numberOfLines={1}>
            {item.weight}
          </Text>

          {/* ETA */}
          <View style={styles.etaRow}>
            <Text style={styles.etaIcon}>⚡</Text>
            <Text style={styles.etaText}>{item.deliveryTime ?? '12 mins'}</Text>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  fullWidthCard: {
    width: '100%',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    padding: 4,
  },
  imgBox: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#F5F5F5',
    position: 'relative',
  },
  img: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  info: {
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 8,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 1,
  },
  pricePill: {
    backgroundColor: PRIMARY_COLOR,
    borderRadius: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  priceText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
  oldPrice: {
    color: '#9CA3AF',
    fontSize: 11,
    fontWeight: '500',
    textDecorationLine: 'line-through',
  },
  offLabel: {
    color: PRIMARY_COLOR,
    fontSize: 10,
    fontWeight: '800',
    marginTop: 2,
    marginBottom: 2,
  },
  dashedLine: {
    height: 1,
    borderStyle: 'dashed',
    borderWidth: 0.5,
    borderColor: '#D1D5DB',
    marginBottom: 4,
  },
  name: {
    color: '#111827',
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 16,
    minHeight: 32,
    marginBottom: 2,
  },
  weight: {
    color: '#9CA3AF',
    fontSize: 10,
    fontWeight: '500',
    marginBottom: 3,
  },
  etaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  etaIcon: {
    fontSize: 9,
  },
  etaText: {
    color: '#9CA3AF',
    fontSize: 9,
    fontWeight: '600',
  },
});
