import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  FlatList,
  Image,
  Keyboard,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { getShortLocationName } from '../services/geocoding';
import {
  getCurrentAccurateLocation,
  requestLocationPermission as requestLocationPermissionService,
} from '../services/location';
import { useProducts } from '../store/ProductContext';
import { useCart } from '../store/CartContext';
import { useUIAnimation } from '../store/UIAnimationContext';
import { PRIMARY_COLOR } from '../constants';
import { BannerCarousel } from '../components/BannerCarousel';
import { ProductCardSkeleton } from '../components/SkeletonLoader';
import { ProductCard } from '../components/ProductCard';
import { Toast } from '../components/Toast';
import {
  HOME_NAV_ITEMS,
  CATEGORY_META,
  getProductsForCategory,
  getHomeSections,
  filterProductsByQuery,
} from '../utils/shopHelpers';

const { width: SW } = Dimensions.get('window');
const CARD_W = 140;
const LOCATION_BAR_H = 56;
const SEARCH_BAR_H = 58;
const SCROLL_THRESHOLD = 12;

/* ── Category chip images ───────────────────────────────────────────────── */
const CAT_CHIP_IMGS: Record<string, string> = {
  all:                'https://images.unsplash.com/photo-1610348725531-acac202b0e6d?w=200&q=80',
  'fresh-vegetables': 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=200&q=80',
  'fresh-fruits':     'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=200&q=80',
  'new-launches':     'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=200&q=80',
  'exotics-premium':  'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=200&q=80',
  organics:           'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&q=80',
  'mangoes-melons':   'https://images.unsplash.com/photo-1553279768-865429fa0078?w=200&q=80',
  'leafy-herbs':      'https://images.unsplash.com/photo-1556801712-76c8eb07bbc9?w=200&q=80',
};

/* ── Shop by Category images & colors ───────────────────────────────────── */
const CAT_IMAGES: Record<string, string> = {
  'fresh-fruits':      'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=400&q=80',
  'fresh-vegetables':  'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&q=80',
  'leafy-herbs':       'https://images.unsplash.com/photo-1556801712-76c8eb07bbc9?w=400&q=80',
  'exotics-premium':   'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=400&q=80',
  organics:            'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80',
  'cuts-sprouts':      'https://images.unsplash.com/photo-1595855759920-86582396756a?w=400&q=80',
};

const CAT_COLORS: Record<string, string> = {
  'fresh-fruits':     '#FFF1EB',
  'fresh-vegetables': '#ECFDF3',
  'leafy-herbs':      '#ECFDF5',
  'exotics-premium':  '#F5F3FF',
  organics:           '#FFF7ED',
  'cuts-sprouts':     '#F0FDFA',
};

/* ═══════════════════════════════════════════════════════════════════════════ */
const HomeScreen = ({ navigation, route }: any) => {
  const { products, loading } = useProducts();
  const { cartCount } = useCart();
  const { setTabBarVisible } = useUIAnimation();
  const insets = useSafeAreaInsets();
  const [activeChip, setActiveChip] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState<'success' | 'info' | 'error'>('info');

  // ── Scroll animation state ──
  const scrollY = useRef(new Animated.Value(0)).current;
  const lastScrollY = useRef(0);
  const headerTranslate = useRef(new Animated.Value(0)).current;
  const chipTranslate = useRef(new Animated.Value(0)).current;
  const isHeaderHidden = useRef(false);

  // Location state from LocationPermission
  const passedAddr = route?.params?.address;
  const [locationName, setLocationName] = useState(
    passedAddr
      ? `${passedAddr.suburb || passedAddr.road || ''}, ${passedAddr.city || ''}`
      : ''
  );
  const [locLoading, setLocLoading] = useState(false);

  const sections = useMemo(() => getHomeSections(products), [products]);
  const chipProducts = useMemo(
    () => getProductsForCategory(products, activeChip),
    [products, activeChip]
  );

  // ── Inline search filtering ──
  const isSearching = searchQuery.trim().length > 0;
  const searchResults = useMemo(() => {
    if (!isSearching) return [];
    try {
      return filterProductsByQuery(products, searchQuery);
    } catch {
      return [];
    }
  }, [products, searchQuery, isSearching]);

  const showToast = (msg: string, type: 'success' | 'info' | 'error' = 'info') => {
    setToastMsg(msg);
    setToastType(type);
    setToastVisible(true);
  };

  /* ── Optimized scroll handler with direction detection ── */
  const handleScroll = useCallback((event: any) => {
    const currentY = event.nativeEvent.contentOffset.y;
    const diff = currentY - lastScrollY.current;

    if (currentY <= 10) {
      // At top — show everything
      if (isHeaderHidden.current) {
        Animated.parallel([
          Animated.spring(headerTranslate, {
            toValue: 0,
            useNativeDriver: true,
            tension: 80,
            friction: 12,
          }),
          Animated.spring(chipTranslate, {
            toValue: 0,
            useNativeDriver: true,
            tension: 80,
            friction: 12,
          }),
        ]).start();
        setTabBarVisible(true);
        isHeaderHidden.current = false;
      }
    } else if (diff > SCROLL_THRESHOLD && !isHeaderHidden.current) {
      // Scrolling UP (content moves up) — hide location bar, tab bar; shift chips up
      Animated.parallel([
        Animated.spring(headerTranslate, {
          toValue: -LOCATION_BAR_H,
          useNativeDriver: true,
          tension: 80,
          friction: 12,
        }),
        Animated.spring(chipTranslate, {
          toValue: -LOCATION_BAR_H * 0.5,
          useNativeDriver: true,
          tension: 80,
          friction: 12,
        }),
      ]).start();
      setTabBarVisible(false);
      isHeaderHidden.current = true;
    } else if (diff < -SCROLL_THRESHOLD && isHeaderHidden.current) {
      // Scrolling DOWN (content moves down) — show everything
      Animated.parallel([
        Animated.spring(headerTranslate, {
          toValue: 0,
          useNativeDriver: true,
          tension: 80,
          friction: 12,
        }),
        Animated.spring(chipTranslate, {
          toValue: 0,
          useNativeDriver: true,
          tension: 80,
          friction: 12,
        }),
      ]).start();
      setTabBarVisible(true);
      isHeaderHidden.current = false;
    }

    lastScrollY.current = currentY;
  }, [headerTranslate, chipTranslate, setTabBarVisible]);

  /* ── Location fetch ── */
  const fetchLocation = useCallback(async () => {
    setLocLoading(true);
    try {
      // Request permission via centralized location service
      const hasPermission = await requestLocationPermissionService();
      if (!hasPermission) {
        showToast('Permission denied. Enable location in settings.', 'error');
        setLocLoading(false);
        return;
      }

      // Get accurate location (GPS + WiFi + cellular fusion with fallback)
      const location = await getCurrentAccurateLocation();
      console.log(`[Home] Location via ${location.provider}: ${location.lat}, ${location.lng}`);

      // Reverse geocode via Google (mandatory) to get short display name
      const locationLabel = await getShortLocationName(location.lat, location.lng);
      setLocationName(locationLabel);
    } catch (error: any) {
      console.warn('[Home] Location fetch failed:', error?.message || error);
      setLocationName('Location detected');
    }
    setLocLoading(false);
  }, []);

  /* ── Chip renderer ── */
  const renderChip = ({ item }: { item: typeof HOME_NAV_ITEMS[number] }) => {
    const isActive = item.id === activeChip;
    return (
      <TouchableOpacity
        style={chip.item}
        onPress={() => setActiveChip(item.id)}
        activeOpacity={0.8}
      >
        <View style={[chip.imgWrap, isActive && chip.imgWrapActive]}>
          <Image
            source={{ uri: CAT_CHIP_IMGS[item.id] ?? CAT_CHIP_IMGS.all }}
            style={chip.img}
          />
        </View>
        <Text style={[chip.label, isActive && chip.labelActive]}>{item.shortLabel}</Text>
        {isActive && <View style={chip.underline} />}
      </TouchableOpacity>
    );
  };

  /* ── Horizontal section renderer ── */
  const renderSection = (title: string, items: any[], categoryId: string) => (
    <View style={s.section} key={title}>
      <Text style={s.sectionTitle}>{title}</Text>
      <FlatList
        data={items}
        keyExtractor={p => `hs-${p.id}`}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.hScroll}
        renderItem={({ item: p }) => (
          <View style={{ width: CARD_W, marginRight: 10 }}>
            <ProductCard
              item={p}
              cardWidth={CARD_W}
              onPress={() => navigation.navigate('ProductDetails', { product: p })}
            />
          </View>
        )}
      />
      <TouchableOpacity
        style={s.seeAllBtn}
        onPress={() => navigation.navigate('Categories', { selectedCategory: categoryId })}
        activeOpacity={0.8}
      >
        <Text style={s.seeAllText}>See All  ▸</Text>
      </TouchableOpacity>
    </View>
  );

  const shopCats = CATEGORY_META.filter(c => c.id !== 'all' && CAT_IMAGES[c.id]).slice(0, 6);

  /* ── Main scroll content as array for FlatList ── */
  const mainContent = useMemo(() => {
    const data: any[] = [];
    data.push({ type: 'banner', id: 'banner' });

    if (activeChip !== 'all' && chipProducts.length > 0) {
      data.push({ type: 'chipFiltered', id: 'chipFiltered', items: chipProducts.slice(0, 8) });
    }

    sections.forEach((sec, idx) => {
      data.push({
        type: 'section',
        id: sec.id,
        title: sec.title,
        items: sec.items,
        categoryId: idx === 0 ? 'fresh-vegetables' : idx === 1 ? 'exotics-premium' : 'all',
      });
    });

    data.push({ type: 'shopCat', id: 'shopCat' });
    data.push({ type: 'spacer', id: 'spacer' });
    return data;
  }, [activeChip, chipProducts, sections]);

  const renderMainItem = ({ item }: any) => {
    switch (item.type) {
      case 'banner':
        return (
          <View style={{ paddingTop: 6 }}>
            <BannerCarousel onBannerPress={() => {}} />
          </View>
        );
      case 'chipFiltered':
        return (
          <View style={s.section}>
            <FlatList
              data={item.items}
              keyExtractor={(p: any) => `chip-${p.id}`}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={s.hScroll}
              renderItem={({ item: p }) => (
                <View style={{ width: CARD_W, marginRight: 10 }}>
                  <ProductCard item={p} cardWidth={CARD_W} onPress={() => navigation.navigate('ProductDetails', { product: p })} />
                </View>
              )}
            />
            <TouchableOpacity style={s.seeAllBtn} onPress={() => navigation.navigate('Categories', { selectedCategory: activeChip })} activeOpacity={0.8}>
              <Text style={s.seeAllText}>See All  ▸</Text>
            </TouchableOpacity>
          </View>
        );
      case 'section':
        return renderSection(item.title, item.items, item.categoryId);
      case 'shopCat':
        return (
          <View style={s.shopCatSection}>
            <Text style={s.sectionTitle}>Shop by Category</Text>
            <View style={s.shopCatGrid}>
              {shopCats.map(cat => (
                <TouchableOpacity
                  key={cat.id}
                  style={[s.shopCatCard, { backgroundColor: CAT_COLORS[cat.id] ?? '#F3F4F6' }]}
                  onPress={() => navigation.navigate('Categories', { selectedCategory: cat.id })}
                  activeOpacity={0.85}
                >
                  <Text style={s.shopCatName}>{cat.label}</Text>
                  <Image source={{ uri: CAT_IMAGES[cat.id] }} style={s.shopCatImg} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );
      case 'spacer':
        return <View style={{ height: 100 + insets.bottom }} />;
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={s.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* ── Animated Location bar (hides on scroll up) ── */}
      <Animated.View
        style={[
          s.locationBar,
          {
            transform: [{ translateY: headerTranslate }],
            zIndex: 10,
          },
        ]}
      >
        <TouchableOpacity
          style={s.locationTouchable}
          onPress={fetchLocation}
          activeOpacity={0.8}
          disabled={locLoading}
        >
          <MaterialIcons name="location-on" size={20} color={PRIMARY_COLOR} />
          <View style={s.locationTextWrap}>
            {locationName ? (
              <>
                <Text style={s.locationMain} numberOfLines={1}>{locationName}</Text>
                <Text style={s.locationSub}>Tap to update</Text>
              </>
            ) : (
              <>
                <Text style={s.locationMain}>
                  {locLoading ? 'Detecting location...' : 'Set delivery location'}
                </Text>
                <Text style={s.locationSub}>Tap to enable location</Text>
              </>
            )}
          </View>
          <Feather name="chevron-down" size={18} color="#6B7280" />
        </TouchableOpacity>
        <View style={s.headerActions}>
          <TouchableOpacity
            style={s.headerIconBtn}
            onPress={() => navigation.navigate('Notifications')}
          >
            <Feather name="bell" size={18} color="#111827" />
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* ── Sticky Search bar (always visible, shifts up when header hides) ── */}
      <Animated.View
        style={[
          s.header,
          {
            transform: [{ translateY: headerTranslate }],
            zIndex: 9,
          },
        ]}
      >
        <View style={s.searchBar}>
          <Feather name="search" size={17} color="#9CA3AF" />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder='Search for "Fresh Veggies"'
            placeholderTextColor="#9CA3AF"
            style={s.searchInput}
            returnKeyType="search"
            blurOnSubmit={false}
            onSubmitEditing={() => {
              try { Keyboard.dismiss(); } catch {}
            }}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <View style={s.clearBtn}>
                <Feather name="x" size={12} color="#6B7280" />
              </View>
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>

      {/* ── Search Results Mode ── */}
      {isSearching ? (
        <FlatList
          data={searchResults}
          keyExtractor={item => `search-${item.id}`}
          numColumns={2}
          columnWrapperStyle={s.searchColumnWrap}
          contentContainerStyle={s.searchListContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <Text style={s.searchResultsCount}>
              {searchResults.length} result{searchResults.length !== 1 ? 's' : ''} for "{searchQuery}"
            </Text>
          }
          renderItem={({ item }) => (
            <View style={s.searchGridItem}>
              <ProductCard
                item={item}
                onPress={() => navigation.navigate('ProductDetails', { product: item })}
              />
            </View>
          )}
          ListEmptyComponent={
            <View style={s.emptySearch}>
              <Feather name="search" size={40} color="#D1D5DB" />
              <Text style={s.emptySearchTitle}>No results found</Text>
              <Text style={s.emptySearchSub}>Try a different search term</Text>
            </View>
          }
        />
      ) : (
        <>
          {/* ── Category chips (animated shift up) ── */}
          <Animated.View
            style={[
              chip.bar,
              {
                transform: [{ translateY: chipTranslate }],
                zIndex: 8,
              },
            ]}
          >
            <FlatList
              data={HOME_NAV_ITEMS}
              keyExtractor={i => i.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={chip.list}
              renderItem={renderChip}
            />
          </Animated.View>

          {/* ── Main content with scroll tracking ── */}
          {loading ? (
            <View style={s.loadingRow}>
              {[0, 1, 2].map(i => (
                <View key={i} style={{ width: CARD_W, marginRight: 10 }}>
                  <ProductCardSkeleton />
                </View>
              ))}
            </View>
          ) : (
            <Animated.FlatList
              data={mainContent}
              keyExtractor={item => item.id}
              renderItem={renderMainItem}
              showsVerticalScrollIndicator={false}
              onScroll={handleScroll}
              scrollEventThrottle={16}
              style={{
                transform: [{ translateY: chipTranslate }],
              }}
            />
          )}
        </>
      )}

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

/* ── Chip styles ── */
const chip = StyleSheet.create({
  bar: { backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  list: { paddingHorizontal: 10, paddingTop: 8, paddingBottom: 6 },
  item: { alignItems: 'center', marginHorizontal: 8, width: 56 },
  imgWrap: {
    width: 46, height: 46, borderRadius: 23, overflow: 'hidden',
    backgroundColor: '#F3F4F6', marginBottom: 4,
    borderWidth: 2, borderColor: 'transparent',
  },
  imgWrapActive: { borderColor: PRIMARY_COLOR },
  img: { width: '100%', height: '100%', resizeMode: 'cover' },
  label: { color: '#6B7280', fontSize: 10, fontWeight: '700', textAlign: 'center', lineHeight: 13 },
  labelActive: { color: PRIMARY_COLOR, fontWeight: '900' },
  underline: {
    width: 26, height: 3, borderRadius: 2,
    backgroundColor: PRIMARY_COLOR, marginTop: 3,
  },
});

/* ── Main styles ── */
const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },

  /* Location bar — animated */
  locationBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    height: LOCATION_BAR_H,
  },
  locationTouchable: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  locationTextWrap: { flex: 1 },
  locationMain: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '800',
  },
  locationSub: {
    color: '#9CA3AF',
    fontSize: 11,
    fontWeight: '500',
    marginTop: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginLeft: 8,
  },
  headerIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Search — sticky */
  header: {
    paddingHorizontal: 14, paddingVertical: 8,
    backgroundColor: '#fff',
  },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#F9FAFB', borderRadius: 12,
    borderWidth: 1, borderColor: '#E5E7EB',
    paddingHorizontal: 14, paddingVertical: 0,
    height: 42,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    color: '#111827',
    paddingVertical: 0,
  },
  clearBtn: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Search results */
  searchResultsCount: {
    color: '#6B7280',
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  searchColumnWrap: {
    paddingHorizontal: 10,
    gap: 8,
    marginBottom: 2,
  },
  searchListContent: {
    paddingVertical: 4,
    paddingBottom: 100,
  },
  searchGridItem: {
    flex: 1,
  },
  emptySearch: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    gap: 10,
  },
  emptySearchTitle: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '800',
  },
  emptySearchSub: {
    color: '#9CA3AF',
    fontSize: 13,
  },

  /* Sections */
  section: { marginTop: 4, marginBottom: 8 },
  sectionTitle: {
    color: '#111827', fontSize: 17, fontWeight: '900',
    paddingHorizontal: 14, paddingVertical: 10,
  },
  hScroll: { paddingLeft: 14, paddingRight: 6 },
  seeAllBtn: {
    marginHorizontal: 14, marginTop: 10,
    borderWidth: 1, borderColor: '#E5E7EB',
    borderRadius: 12, padding: 12,
    alignItems: 'center',
  },
  seeAllText: { color: '#111827', fontSize: 13, fontWeight: '800' },

  /* Shop by Category */
  shopCatSection: {
    borderTopWidth: 8, borderTopColor: '#F3F4F6',
    paddingTop: 4,
  },
  shopCatGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: 14, gap: 10,
  },
  shopCatCard: {
    width: (SW - 28 - 20) / 3,
    borderRadius: 14, padding: 10,
    height: 120, justifyContent: 'space-between',
    overflow: 'hidden',
  },
  shopCatName: {
    color: '#111827', fontSize: 13, fontWeight: '800', lineHeight: 17,
  },
  shopCatImg: {
    width: 56, height: 56, borderRadius: 10,
    alignSelf: 'flex-end', resizeMode: 'cover',
  },

  loadingRow: { flexDirection: 'row', paddingHorizontal: 14, paddingTop: 16 },
});

export default HomeScreen;
