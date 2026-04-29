import React from 'react';
import { Platform, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { NavigationContainer, DefaultTheme, RouteProp, useNavigation } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import SplashScreen from './src/screens/SplashScreen';
import LoginScreen from './src/screens/LoginScreen';
import LocationPermissionScreen from './src/screens/LocationPermissionScreen';
import HomeScreen from './src/screens/HomeScreen';
import CategoryScreen from './src/screens/CategoryScreen';
import CartScreen from './src/screens/CartScreen';
import CheckoutScreen from './src/screens/CheckoutScreen';
import ProductDetailsScreen from './src/screens/ProductDetailsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import EditProfileScreen from './src/screens/EditProfileScreen';
import ManageAddressesScreen from './src/screens/ManageAddressesScreen';
import OrdersHistoryScreen from './src/screens/OrdersHistoryScreen';
import OrderTrackingScreen from './src/screens/OrderTrackingScreen';
import SearchScreen from './src/screens/SearchScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import HelpScreen from './src/screens/HelpScreen';
import { CartProvider, useCart } from './src/store/CartContext';
import { ProductProvider } from './src/store/ProductContext';
import { AuthProvider } from './src/store/AuthContext';
import { UIAnimationProvider, useUIAnimation } from './src/store/UIAnimationContext';
import { PRIMARY_COLOR } from './src/constants';
import { formatCurrency } from './src/utils/shopHelpers';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

/* ── Constants ── */
const TAB_BAR_BASE_HEIGHT = 56;

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#FFFFFF',
    primary: PRIMARY_COLOR,
    card: '#FFFFFF',
    border: '#E2E8F0',
    text: '#111827',
  },
};

/* ═══════════════════════════════════════════════════════════════════════════
 * FLOATING CART BUTTON — always visible above tab bar
 * ═══════════════════════════════════════════════════════════════════════════ */
const FloatingCartButton = React.memo(() => {
  const { cartCount, amountToFreeShipping } = useCart();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();

  if (cartCount === 0) return null;

  /*
   * Bottom positioning formula:
   *   insets.bottom  → system gesture bar / home indicator height
   *   TAB_BAR_BASE_HEIGHT → tab bar content height (icons + labels)
   *   12 → visual breathing room between cart card and tab bar
   *
   * This ensures the floating card sits ABOVE the tab bar on every device.
   */
  const bottomOffset = insets.bottom + TAB_BAR_BASE_HEIGHT + 12;

  return (
    <View
      style={[
        floatStyles.wrapper,
        { bottom: bottomOffset },
      ]}
      pointerEvents="box-none"
    >
      <View style={floatStyles.container}>
        {/* Free delivery progress pill */}
        {amountToFreeShipping > 0 && (
          <View style={floatStyles.deliveryPill}>
            <View style={floatStyles.deliveryIconWrap}>
              <MaterialIcons name="local-shipping" size={16} color="#FFFFFF" />
            </View>
            <View style={floatStyles.deliveryTextWrap}>
              <Text style={floatStyles.deliveryTitle}>Unlock free delivery</Text>
              <Text style={floatStyles.deliverySub}>
                Shop for {formatCurrency(amountToFreeShipping)} more
              </Text>
            </View>
          </View>
        )}

        {/* Cart button */}
        <TouchableOpacity
          style={floatStyles.cartBtn}
          onPress={() => navigation.navigate('Cart')}
          activeOpacity={0.9}
        >
          <MaterialCommunityIcons name="cart" size={22} color="#FFFFFF" />
          <View>
            <Text style={floatStyles.cartLabel}>Cart</Text>
            <Text style={floatStyles.cartCount}>
              {cartCount} item{cartCount !== 1 ? 's' : ''}
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
});

const floatStyles = StyleSheet.create({
  /*
   * wrapper: full-width absolute layer that sits above everything.
   * pointerEvents="box-none" lets taps pass through to content below
   * where the cart card isn't covering.
   */
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    // bottom is set dynamically
    zIndex: 9999,
    ...Platform.select({
      android: { elevation: 20 },
      ios: {},
    }),
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 12,
  },
  deliveryPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#1E293B',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 12,
  },
  deliveryIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deliveryTextWrap: {
    flex: 1,
  },
  deliveryTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  deliverySub: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 11,
    fontWeight: '500',
    marginTop: 1,
  },
  cartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#22C55E',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#22C55E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 12,
  },
  cartLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
  cartCount: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 11,
    fontWeight: '600',
  },
});

/* ═══════════════════════════════════════════════════════════════════════════
 * TAB CONFIGURATION
 * ═══════════════════════════════════════════════════════════════════════════ */
const TAB_META: Record<
  string,
  { label: string; feather?: string; material?: string; materialCommunity?: string }
> = {
  Home: { label: 'Home', materialCommunity: 'home-variant' },
  Categories: { label: 'Categories', materialCommunity: 'shape-outline' },
  BuyAgain: { label: 'Buy Again', materialCommunity: 'shopping-outline' },
  Profile: { label: 'Account', feather: 'user' },
};

/* ═══════════════════════════════════════════════════════════════════════════
 * MAIN TABS
 * ═══════════════════════════════════════════════════════════════════════════ */
function MainTabs({ route }: { route?: RouteProp<Record<string, object | undefined>, string> }) {
  const { tabBarTranslateY } = useUIAnimation();
  const insets = useSafeAreaInsets();
  const homeParams = route?.params;

  // Tab bar total height = base + system bottom inset
  const tabBarHeight = TAB_BAR_BASE_HEIGHT + insets.bottom;

  return (
    <View style={{ flex: 1 }}>
      <Tab.Navigator
        screenOptions={({ route: tabRoute }) => {
          const meta = TAB_META[tabRoute.name];
          return {
            headerShown: false,
            tabBarActiveTintColor: '#010e01ff',
            tabBarInactiveTintColor: '#9CA3AF',
            tabBarStyle: [
              {
                height: tabBarHeight,
                paddingTop: 6,
                paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
                borderTopWidth: 1,
                borderTopColor: '#F3F4F6',
                elevation: 0,
                shadowOpacity: 0,
                backgroundColor: '#FFFFFF',
                transform: [{ translateY: tabBarTranslateY }],
              },
            ] as any,
            tabBarItemStyle: styles.tabItem,
            tabBarLabelStyle: styles.tabLabel,
            // eslint-disable-next-line react/no-unstable-nested-components
            tabBarIcon: ({ color, focused }: { color: string; focused: boolean }) => {
              const iconSize = focused ? 24 : 22;
              if (meta?.materialCommunity) {
                return (
                  <MaterialCommunityIcons
                    name={meta.materialCommunity as any}
                    size={iconSize}
                    color={color}
                  />
                );
              }
              if (meta?.material) {
                return (
                  <MaterialIcons name={meta.material as any} size={iconSize} color={color} />
                );
              }
              return (
                <Feather name={(meta?.feather ?? 'circle') as any} size={iconSize} color={color} />
              );
            },
          };
        }}
      >
        <Tab.Screen name="Home" component={HomeScreen} initialParams={homeParams} />
        <Tab.Screen
          name="Categories"
          component={CategoryScreen}
          options={{
            // eslint-disable-next-line react/no-unstable-nested-components
            tabBarIcon: ({ color, focused }: { color: string; focused: boolean }) => (
              <MaterialCommunityIcons
                name="shape-outline"
                size={focused ? 24 : 22}
                color={color}
              />
            ),
          }}
        />
        <Tab.Screen
          name="BuyAgain"
          component={OrdersHistoryScreen}
          options={{ tabBarLabel: 'Buy Again' }}
        />
        <Tab.Screen name="Profile" component={ProfileScreen} />
      </Tab.Navigator>

      {/*
       * FloatingCartButton is rendered AFTER Tab.Navigator
       * so it sits above in the native view hierarchy.
       * It uses absolute positioning + high zIndex/elevation.
       */}
      <FloatingCartButton />
    </View>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
 * NAVIGATION
 * ═══════════════════════════════════════════════════════════════════════════ */
function AppNavigator() {
  return (
    <Stack.Navigator initialRouteName="Splash" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Location" component={LocationPermissionScreen} />
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen name="ProductDetails" component={ProductDetailsScreen} />
      <Stack.Screen name="Cart" component={CartScreen} />
      <Stack.Screen name="Checkout" component={CheckoutScreen} />
      <Stack.Screen name="ManageAddresses" component={ManageAddressesScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      <Stack.Screen name="OrderTracking" component={OrderTrackingScreen} />
      <Stack.Screen name="Search" component={SearchScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="Help" component={HelpScreen} />
    </Stack.Navigator>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
 * APP ROOT
 * ═══════════════════════════════════════════════════════════════════════════ */
function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <AuthProvider>
        <ProductProvider>
          <CartProvider>
            <UIAnimationProvider>
              <NavigationContainer
                theme={navigationTheme}
                fallback={
                  <View style={styles.fallback}>
                    <Text>Loading...</Text>
                  </View>
                }
              >
                <AppNavigator />
              </NavigationContainer>
            </UIAnimationProvider>
          </CartProvider>
        </ProductProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  tabItem: {
    paddingVertical: 2,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
  },
});

export default App;
