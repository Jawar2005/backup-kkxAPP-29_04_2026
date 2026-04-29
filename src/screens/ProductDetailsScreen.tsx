import React, { useMemo, useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import { useCart } from '../store/CartContext';
import { useProducts } from '../store/ProductContext';
import { PRIMARY_COLOR } from '../constants';
import { ProductCard } from '../components/ProductCard';
import { formatCurrency, getCartItemKey } from '../utils/shopHelpers';
import { Toast } from '../components/Toast';

const SIZE_OPTIONS = [
  { label: '250 g', factor: 0.5 },
  { label: '500 g', factor: 1.0 },
  { label: '1 kg', factor: 1.8 },
];

const ProductDetailsScreen = ({ navigation, route }: any) => {
  const { addToCart, cartCount, wishlist, addToWishlist, removeFromWishlist, getItemCount, updateQuantity } = useCart();
  const { products } = useProducts();
  const product = route?.params?.product;
  const [selectedSize, setSelectedSize] = useState(SIZE_OPTIONS[1]);
  const [showFullDesc, setShowFullDesc] = useState(false);
  const addScale = useRef(new Animated.Value(1)).current;

  // Toast state
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState<'success' | 'info' | 'error'>('success');

  const isWishlisted = wishlist.some((w: any) => w.productId === product?.id);

  const priceForSize = useMemo(() => {
    if (!product) return 0;
    return Math.round(product.price * selectedSize.factor);
  }, [product, selectedSize]);

  const oldPriceForSize = useMemo(() => {
    if (!product?.oldPrice) return 0;
    return Math.round(product.oldPrice * selectedSize.factor);
  }, [product, selectedSize]);

  const rupeesOff = oldPriceForSize > priceForSize ? oldPriceForSize - priceForSize : 0;

  // Dynamic cart qty for this product + size
  const resolvedProductId = Number(product?.id ?? 0);
  const resolvedSize = selectedSize?.label ?? null;
  const cartItemId = getCartItemKey(resolvedProductId, resolvedSize);
  const currentQty = getItemCount(resolvedProductId, resolvedSize);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p: any) => p.category === product.category && p.id !== product.id)
      .slice(0, 8);
  }, [products, product]);

  if (!product) {
    return (
      <SafeAreaView style={s.container}>
        <View style={s.emptyState}>
          <Text style={s.emptyTitle}>Product not found</Text>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={s.emptyLink}>← Go back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const showToast = (msg: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastMsg(msg);
    setToastType(type);
    setToastVisible(true);
  };

  const handleAddToCart = () => {
    Animated.sequence([
      Animated.spring(addScale, { toValue: 0.92, useNativeDriver: true, tension: 200, friction: 8 }),
      Animated.spring(addScale, { toValue: 1, useNativeDriver: true, tension: 200, friction: 8 }),
    ]).start();

    const numericId = Number(product.id);

    addToCart({
      productId: numericId,
      name: product.name,
      price: priceForSize,
      unitPrice: priceForSize,
      baseUnitPrice: priceForSize,
      oldPrice: oldPriceForSize > 0 ? oldPriceForSize : undefined,
      image: product.image,
      weight: selectedSize.label,
      selectedSize: selectedSize.label,
      category: product.category,
      quantity: 1,
      deliveryTime: product.deliveryTime ?? '12 mins',
    });

    showToast(`${product.name} (${selectedSize.label}) added to cart ✓`, 'success');
  };

  const handleIncrease = () => {
    if (currentQty === 0) {
      handleAddToCart();
    } else {
      updateQuantity(cartItemId, 'increase');
      showToast(`${product.name} qty updated`, 'info');
    }
  };

  const handleDecrease = () => {
    if (currentQty > 0) {
      updateQuantity(cartItemId, 'decrease');
      if (currentQty === 1) {
        showToast(`${product.name} removed from cart`, 'info');
      }
    }
  };

  const handleWishlistToggle = () => {
    if (isWishlisted) {
      removeFromWishlist(product.id);
      showToast('Removed from wishlist', 'info');
    } else {
      addToWishlist({
        productId: product.id,
        name: product.name,
        image: product.image,
        unitPrice: product.price,
        selectedSize: selectedSize.label,
        addedAt: new Date().toISOString(),
        weight: product.weight,
      });
      showToast('Added to wishlist ❤️', 'success');
    }
  };

  const description = product.description ||
    `${product.name} — freshly sourced and handpicked for quality. Sourced directly from trusted farmers and delivered to your doorstep in minutes.`;

  return (
    <SafeAreaView style={s.container}>
      {/* ── Header ── */}
      <View style={s.header}>
        <TouchableOpacity style={s.headerBtn} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={20} color="#111827" />
        </TouchableOpacity>
        <View style={s.headerCenter}>
          <View style={s.etaChip}>
            <Text style={s.etaIcon}>⚡</Text>
            <Text style={s.etaText}>10 min delivery</Text>
          </View>
        </View>
        <TouchableOpacity style={s.headerBtn} onPress={handleWishlistToggle}>
          <Feather
            name="heart"
            size={20}
            color={isWishlisted ? '#EF4444' : '#9CA3AF'}
          />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* ── Product Image (square, curved corners) ── */}
        <View style={s.imageWrap}>
          <Image source={{ uri: product.image }} style={s.productImage} />
          {rupeesOff > 0 && (
            <View style={s.discBadge}>
              <Text style={s.discText}>₹{rupeesOff} OFF</Text>
            </View>
          )}
        </View>

        {/* ── Product Info ── */}
        <View style={s.infoSection}>
          <Text style={s.productName}>{product.name}</Text>
          <Text style={s.productWeight}>{product.weight}</Text>

          {/* Price row */}
          <View style={s.priceRow}>
            <View style={s.pricePill}>
              <Text style={s.priceText}>{formatCurrency(priceForSize)}</Text>
            </View>
            {oldPriceForSize > 0 && (
              <Text style={s.oldPrice}>₹{oldPriceForSize}</Text>
            )}
          </View>
          {rupeesOff > 0 && (
            <Text style={s.offLabel}>₹{rupeesOff} OFF</Text>
          )}

          {/* Benefits */}
          <View style={s.benefitsRow}>
            {[
              { icon: '⚡', text: '10 min delivery' },
              { icon: '🛡️', text: 'Quality guaranteed' },
              { icon: '↩️', text: 'Easy returns' },
            ].map(b => (
              <View key={b.text} style={s.benefitChip}>
                <Text style={s.benefitIcon}>{b.icon}</Text>
                <Text style={s.benefitText}>{b.text}</Text>
              </View>
            ))}
          </View>

          {/* Size picker */}
          <Text style={s.sectionLabel}>SELECT SIZE</Text>
          <View style={s.sizeRow}>
            {SIZE_OPTIONS.map(option => {
              const isActive = option.label === selectedSize.label;
              const chipPrice = Math.round(product.price * option.factor);
              return (
                <TouchableOpacity
                  key={option.label}
                  style={[s.sizeChip, isActive && s.sizeChipActive]}
                  onPress={() => setSelectedSize(option)}
                  activeOpacity={0.85}
                >
                  <Text style={[s.sizeChipLabel, isActive && s.sizeChipLabelActive]}>
                    {option.label}
                  </Text>
                  <Text style={[s.sizeChipPrice, isActive && s.sizeChipPriceActive]}>
                    {formatCurrency(chipPrice)}
                  </Text>
                  {isActive && (
                    <View style={s.sizeChipCheck}>
                      <Feather name="check" size={10} color="#fff" />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Description */}
          <Text style={s.sectionLabel}>ABOUT THIS ITEM</Text>
          <Text style={s.descText} numberOfLines={showFullDesc ? undefined : 3}>
            {description}
          </Text>
          <TouchableOpacity onPress={() => setShowFullDesc(!showFullDesc)}>
            <Text style={s.readMore}>{showFullDesc ? 'Show less ↑' : 'Read more ↓'}</Text>
          </TouchableOpacity>

          {/* Delivery info card */}
          <View style={s.deliveryCard}>
            <Text style={s.deliveryTitle}>⚡ Delivery in 10-20 mins</Text>
            <Text style={s.deliverySub}>Free delivery on orders above ₹200</Text>
          </View>
        </View>

        {/* ── Related Products (horizontal scroll with ProductCard) ── */}
        {relatedProducts.length > 0 && (
          <View style={s.relatedSection}>
            <Text style={s.relatedTitle}>You might also like</Text>
            <FlatList
              data={relatedProducts}
              keyExtractor={item => `related-${item.id}`}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={s.relatedList}
              renderItem={({ item }) => (
                <View style={{ width: 140, marginRight: 10 }}>
                  <ProductCard
                    item={item}
                    cardWidth={140}
                    onPress={() => navigation.push('ProductDetails', { product: item })}
                  />
                </View>
              )}
            />
          </View>
        )}
      </ScrollView>

      {/* ── Bottom Bar with Dynamic Qty ── */}
      <Animated.View style={[s.bottomBar, { transform: [{ scale: addScale }] }]}>
        <View>
          <Text style={s.bottomPrice}>{formatCurrency(priceForSize)}</Text>
          <Text style={s.bottomSize}>{selectedSize.label} pack</Text>
        </View>

        {currentQty > 0 ? (
          /* ── Qty stepper when item is in cart ── */
          <View style={s.qtyRow}>
            <TouchableOpacity style={s.qtyBtn} onPress={handleDecrease} activeOpacity={0.85}>
              <Feather name={currentQty === 1 ? 'trash-2' : 'minus'} size={16} color="#fff" />
            </TouchableOpacity>
            <Text style={s.qtyText}>{currentQty}</Text>
            <TouchableOpacity style={s.qtyBtn} onPress={handleIncrease} activeOpacity={0.85}>
              <Feather name="plus" size={16} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
              style={s.goToCartBtn}
              onPress={() => navigation.navigate('Cart')}
              activeOpacity={0.88}
            >
              <Text style={s.goToCartText}>Go to Cart</Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* ── Add to Cart button when not in cart ── */
          <TouchableOpacity style={s.addToCartBtn} onPress={handleAddToCart} activeOpacity={0.88}>
            <Feather name="shopping-bag" size={17} color="#fff" />
            <Text style={s.addToCartText}>Add to Cart</Text>
          </TouchableOpacity>
        )}
      </Animated.View>

      {/* Toast */}
      <Toast
        visible={toastVisible}
        message={toastMsg}
        type={toastType}
        onHide={() => setToastVisible(false)}
      />
    </SafeAreaView>
  );
};

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },

  /* Header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  headerBtn: {
    width: 38, height: 38, borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center', justifyContent: 'center',
  },
  headerCenter: { flex: 1, alignItems: 'center' },
  etaChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#F0FDF4', borderRadius: 999,
    paddingHorizontal: 12, paddingVertical: 5,
  },
  etaIcon: { fontSize: 12 },
  etaText: { color: PRIMARY_COLOR, fontSize: 12, fontWeight: '800' },

  /* Product image — square, all 4 corners curved */
  imageWrap: {
    marginHorizontal: 14,
    marginTop: 14,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#F5F5F5',
    position: 'relative',
    aspectRatio: 1,
  },
  productImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  discBadge: {
    position: 'absolute',
    top: 12, left: 12,
    backgroundColor: PRIMARY_COLOR,
    borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  discText: { color: '#fff', fontSize: 12, fontWeight: '900' },

  /* Info */
  infoSection: {
    paddingHorizontal: 14,
    paddingTop: 16,
  },
  productName: {
    color: '#111827', fontSize: 20, fontWeight: '900',
    letterSpacing: -0.3,
  },
  productWeight: {
    color: '#9CA3AF', fontSize: 13, fontWeight: '600',
    marginTop: 3,
  },
  priceRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginTop: 12,
  },
  pricePill: {
    backgroundColor: PRIMARY_COLOR,
    borderRadius: 7, paddingHorizontal: 10, paddingVertical: 4,
  },
  priceText: { color: '#fff', fontSize: 18, fontWeight: '900' },
  oldPrice: {
    color: '#9CA3AF', fontSize: 14, fontWeight: '500',
    textDecorationLine: 'line-through',
  },
  offLabel: {
    color: PRIMARY_COLOR, fontSize: 12, fontWeight: '800',
    marginTop: 4,
  },

  /* Benefits */
  benefitsRow: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 8,
    marginTop: 14,
  },
  benefitChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#F9FAFB', borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 6,
  },
  benefitIcon: { fontSize: 12 },
  benefitText: { color: '#4B5563', fontSize: 11, fontWeight: '600' },

  /* Size picker */
  sectionLabel: {
    color: '#9CA3AF', fontSize: 11, fontWeight: '800',
    letterSpacing: 0.8, marginTop: 20, marginBottom: 10,
  },
  sizeRow: { flexDirection: 'row', gap: 10 },
  sizeChip: {
    flex: 1, borderWidth: 1.5, borderColor: '#E5E7EB',
    borderRadius: 14, paddingVertical: 12,
    alignItems: 'center', position: 'relative',
  },
  sizeChipActive: { borderColor: PRIMARY_COLOR, backgroundColor: '#F0FDF4' },
  sizeChipLabel: { color: '#374151', fontSize: 14, fontWeight: '700' },
  sizeChipLabelActive: { color: PRIMARY_COLOR, fontWeight: '800' },
  sizeChipPrice: { color: '#9CA3AF', fontSize: 12, marginTop: 4, fontWeight: '600' },
  sizeChipPriceActive: { color: PRIMARY_COLOR, fontWeight: '700' },
  sizeChipCheck: {
    position: 'absolute', top: -6, right: -6,
    width: 18, height: 18, borderRadius: 9,
    backgroundColor: PRIMARY_COLOR,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#fff',
  },

  /* Description */
  descText: { color: '#4B5563', fontSize: 13, lineHeight: 21 },
  readMore: { color: PRIMARY_COLOR, fontSize: 13, fontWeight: '800', marginTop: 6 },

  /* Delivery card */
  deliveryCard: {
    marginTop: 16, backgroundColor: '#F0FDF4',
    borderRadius: 14, padding: 14,
  },
  deliveryTitle: { color: '#111827', fontSize: 13, fontWeight: '700' },
  deliverySub: { color: '#6B7280', fontSize: 11, marginTop: 2 },

  /* Related */
  relatedSection: { marginTop: 20, paddingLeft: 14 },
  relatedTitle: { color: '#111827', fontSize: 17, fontWeight: '900', marginBottom: 12 },
  relatedList: { paddingRight: 14 },

  /* Bottom bar */
  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: '#fff',
    borderTopWidth: 1, borderTopColor: '#F3F4F6',
    paddingHorizontal: 16, paddingTop: 14, paddingBottom: 28,
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: -4 },
    shadowRadius: 8,
  },
  bottomPrice: { color: '#111827', fontSize: 22, fontWeight: '900' },
  bottomSize: { color: '#9CA3AF', fontSize: 12, fontWeight: '600', marginTop: 2 },

  /* Add to cart button */
  addToCartBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: PRIMARY_COLOR, borderRadius: 14,
    paddingHorizontal: 24, paddingVertical: 14,
  },
  addToCartText: { color: '#fff', fontSize: 15, fontWeight: '800' },

  /* Qty stepper row */
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  qtyBtn: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: PRIMARY_COLOR,
    alignItems: 'center', justifyContent: 'center',
  },
  qtyText: {
    color: '#111827', fontSize: 18, fontWeight: '900',
    minWidth: 28, textAlign: 'center',
  },
  goToCartBtn: {
    backgroundColor: '#F43F5E',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginLeft: 6,
  },
  goToCartText: {
    color: '#fff', fontSize: 13, fontWeight: '800',
  },

  /* Empty */
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { color: '#111827', fontSize: 18, fontWeight: '800' },
  emptyLink: { color: PRIMARY_COLOR, fontSize: 14, fontWeight: '800', marginTop: 10 },
});

export default ProductDetailsScreen;
