# Developer Guide - Using Enhanced Cart Features

## 🚀 Quick Start

### 1. Using Wishlist

```tsx
import { useCart } from './CartContext';

const MyComponent = () => {
  const { 
    wishlist,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    moveToCart 
  } = useCart();

  // Add to wishlist
  const handleAddToWishlist = (product) => {
    addToWishlist(product);
  };

  // Check if item in wishlist
  const inWishlist = isInWishlist(product.id, product.selectedSize);

  // Move from wishlist to cart
  const handleMoveToCart = (wishlistItem) => {
    moveToCart(wishlistItem);
  };

  return (
    <>
      <TouchableOpacity 
        onPress={handleAddToWishlist}
        style={inWishlist ? { color: 'red' } : { color: 'gray' }}
      >
        ❤️ Wishlist
      </TouchableOpacity>

      {wishlist.map(item => (
        <View key={`${item.productId}-${item.selectedSize}`}>
          <Button onPress={() => handleMoveToCart(item)}>
            Move to Cart
          </Button>
        </View>
      ))}
    </>
  );
};
```

---

### 2. Applying Promo Codes

```tsx
import { useCart } from './CartContext';
import PromoCodeModal from './PromoCodeModal';

const CheckoutComponent = () => {
  const { appliedPromo, applyPromoCode, removePromo, cartTotal } = useCart();
  const [promoModalVisible, setPromoModalVisible] = useState(false);

  const handleApplyPromo = (code: string) => {
    applyPromoCode(code);
  };

  return (
    <>
      {/* Show applied promo */}
      {appliedPromo?.isValid && (
        <View style={styles.promoDisplay}>
          <Text>✓ {appliedPromo.promoCode?.code} applied</Text>
          <Text>Save ₹{Math.floor(appliedPromo.discount)}</Text>
          <Button onPress={removePromo}>Remove</Button>
        </View>
      )}

      {/* Open promo modal */}
      <Button onPress={() => setPromoModalVisible(true)}>
        Add Promo Code
      </Button>

      <PromoCodeModal
        visible={promoModalVisible}
        onClose={() => setPromoModalVisible(false)}
        cartTotal={cartTotal}
      />
    </>
  );
};
```

---

### 3. Cart Analytics

```tsx
import { useCart } from './CartContext';

const CartAnalyticsComponent = () => {
  const { cartAnalytics } = useCart();

  return (
    <View>
      <Text>Items: {cartAnalytics.itemCount}</Text>
      <Text>Unique Products: {cartAnalytics.uniqueProducts}</Text>
      <Text>Avg Price: ₹{cartAnalytics.avgItemPrice}</Text>
      <Text>Savings: ₹{cartAnalytics.estimatedSavings}</Text>
      <Text>Free Shipping In: ₹{cartAnalytics.amountToFreeship}</Text>
      <ProgressBar 
        value={(cartAnalytics.totalCartValue / 200) * 100}
      />
    </View>
  );
};
```

---

### 4. Using Cart Utilities

```tsx
import { 
  useCartQuantity,
  useCartMetrics,
  formatPrice,
  calculateLineTotal,
  validateCart 
} from './cartUtils';

// Quick quantity adjustment
const CartItemComponent = ({ item }) => {
  const { currentQty, quickSetQuantity, increment, decrement } = 
    useCartQuantity(item.id);

  return (
    <>
      <Button onPress={() => quickSetQuantity(1)}>Qty: 1</Button>
      <Button onPress={() => quickSetQuantity(5)}>Qty: 5</Button>
      <Button onPress={() => quickSetQuantity(10)}>Qty: 10</Button>
      
      <Text>{currentQty}</Text>
      <Button onPress={increment}>+</Button>
      <Button onPress={decrement}>-</Button>
    </>
  );
};

// Format prices
<Text>{formatPrice(item.unitPrice)}</Text>

// Calculate line totals
const lineTotal = calculateLineTotal(item.unitPrice, item.quantity);

// Validate before checkout
const CheckoutButton = ({ items, minAmount = 100 }) => {
  const { valid, message } = validateCart(items, minAmount);

  if (!valid) {
    return <Text style={{color: 'red'}}>{message}</Text>;
  }

  return <Button>Proceed to Checkout</Button>;
};
```

---

### 5. Abandoned Cart Recovery

```tsx
import { useCart } from './CartContext';

const AppComponent = () => {
  const { saveAbandonedCart, abandonedCart, recoverAbandonedCart } = 
    useCart();

  // Save when user leaves the app
  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', () => {
      saveAbandonedCart();
    });

    return unsubscribe;
  }, [navigation]);

  // Show recovery option when app loads
  useEffect(() => {
    if (abandonedCart && abandonedCart.items.length > 0) {
      Alert.alert(
        'Recover Cart?',
        'You have items in your cart from before',
        [
          {
            text: 'Recover',
            onPress: recoverAbandonedCart
          },
          {
            text: 'Skip',
            onPress: () => {} // Do nothing
          }
        ]
      );
    }
  }, []);

  return null;
};
```

---

### 6. Stock Limit Validation

```tsx
// When adding product with stock limit
const product = {
  id: 1,
  name: 'Fresh Milk',
  price: 45,
  stockLimit: 5, // Max 5 units available
  quantity: 1
};

addToCart(product);

// If trying to add more than stock limit:
// Error: "Only 5 items available in stock"
```

---

### 7. Custom Promo Codes

To add new promo codes, edit `PromoCodeManager.ts`:

```tsx
// Add to PROMO_CODES_DB array
{
  code: 'SPRING2024',
  discount: 15,
  discountType: 'percentage',
  minAmount: 300,
  expiryDate: '2024-05-31',
  description: 'Spring season special',
  active: true
}
```

---

## 📊 Order Calculation Example

```tsx
// Cart has:
// - Shirt ₹500 (old: ₹750)
// - Pants ₹800 (old: ₹1200)

const cartTotal = 1300;
const oldPrices = [750, 1200];
const appliedPromo = { discount: 200, code: 'SAVE20' };

// Calculation:
const SUBTOTAL = 1300;
const PROMO_DISCOUNT = 200;
const AFTER_DISCOUNT = 1300 - 200 = 1100;
const DELIVERY_FEE = 0; // Free (1100 > 200)
const HANDLING_CHARGE = 5;
const TO_PAY = 1100 + 0 + 5 = ₹1105;

// Savings:
// Item savings: (750+1200) - 1300 = ₹650
// Promo savings: ₹200
// Delivery savings: ₹40
// Total Savings: ₹890
```

---

## 🔍 Type Definitions

```tsx
// Import and use enhanced types
import { 
  PromoCode,
  WishlistItem,
  AbandonedCart,
  CartAnalytics 
} from './types/index';

// Example with proper typing
const myWishlistHandler = (item: WishlistItem): void => {
  console.log(`Item: ${item.name}, Added: ${item.addedAt}`);
};

const myCartAnalytics = (analytics: CartAnalytics): void => {
  if (analytics.deliveryFeeStatus === 'free') {
    showNotification('Free Shipping Applied!');
  }
};
```

---

## ⚠️ Common Issues & Solutions

### Issue: Promo not applying
```tsx
// Solution: Check if code is in database and active
import { PROMO_CODES_DB } from './PromoCodeManager';
console.log('Available codes:', PROMO_CODES_DB);

// Also check cart total meets minimum
const result = validatePromoCode('SAVE20', cartTotal);
console.log('Validation result:', result);
```

### Issue: Wishlist not persisting
```tsx
// Solution: Ensure AsyncStorage works
import AsyncStorage from '@react-native-async-storage/async-storage';

// Test it:
await AsyncStorage.setItem('test', 'value');
const test = await AsyncStorage.getItem('test');
console.log(test); // Should print 'value'
```

### Issue: Stock limit not working
```tsx
// Solution: Ensure product has stockLimit property
const product = {
  id: 1,
  name: 'Item',
  price: 100,
  stockLimit: 5  // <-- Required
};
addToCart(product);
```

---

## 🎯 Best Practices

1. **Always validate cart before checkout**
   ```tsx
   const { valid, message } = validateCart(cartItems);
   if (!valid) throw new Error(message);
   ```

2. **Display user-friendly error messages**
   ```tsx
   const { error } = useCart();
   if (error) <AlertBox>{error}</AlertBox>;
   ```

3. **Handle abandoned cart recovery**
   ```tsx
   // Check on app launch
   const { abandonedCart } = useCart();
   if (abandonedCart?.items.length > 0) {
     // Offer recovery
   }
   ```

4. **Persist cart frequently**
   ```tsx
   // Already handled by CartContext debounce
   // No additional code needed
   ```

5. **Use analytics for insights**
   ```tsx
   const metrics = useCartMetrics();
   trackAnalytics('cart_view', metrics);
   ```

---

## 📝 Testing Checklist

- [ ] Add item to cart
- [ ] Add same item again (check quantity increases)
- [ ] Add item with different size (check separate entry)
- [ ] Add to wishlist
- [ ] Move from wishlist to cart
- [ ] Apply valid promo code
- [ ] Try invalid promo code
- [ ] Verify savings display
- [ ] Check free shipping threshold
- [ ] Verify cart persists after app restart
- [ ] Test abandoned cart recovery
- [ ] Verify stock limits enforce
- [ ] Test promo code modal

---

## 🚨 Error Handling Strategy

All errors follow this pattern for consistency:

```tsx
{
  "error": {
    "type": "validation" | "storage" | "network",
    "message": "User-friendly message",
    "code": "PROMO_INVALID" | "STOCK_LIMIT_EXCEEDED" | ...
  }
}
```

Display errors to users with:
```tsx
<Alert.alert('Oops!', error);
```
