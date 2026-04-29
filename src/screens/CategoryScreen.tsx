import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import { useProducts } from '../store/ProductContext';
import { PRIMARY_COLOR } from '../constants';
import { ProductCard } from '../components/ProductCard';
import { ProductCardSkeleton } from '../components/SkeletonLoader';
import { CATEGORY_META, getProductsForCategory, filterProductsByQuery } from '../utils/shopHelpers';

const CAT_IMGS: Record<string, string> = {
  all: 'https://images.unsplash.com/photo-1610348725531-acac202b0e6d?w=200&q=80',
  'fresh-vegetables': 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=200&q=80',
  'new-launches': 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=200&q=80',
  'fresh-fruits': 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=200&q=80',
  'exotics-premium': 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=200&q=80',
  'mangoes-melons': 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=200&q=80',
  organics: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&q=80',
  'leafy-herbs': 'https://images.unsplash.com/photo-1556801712-76c8eb07bbc9?w=200&q=80',
  'flowers-leaves': 'https://images.unsplash.com/photo-1490750967868-88aa4f44baee?w=200&q=80',
  'bouquets-plants': 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=200&q=80',
  'cuts-sprouts': 'https://images.unsplash.com/photo-1595855759920-86582396756a?w=200&q=80',
};

const SIDEBAR_ITEM_HEIGHT = 74;

const CategoryScreen = ({ navigation, route }: any) => {
  const { products, loading } = useProducts();
  const { width } = useWindowDimensions();

  const initialCategory = route?.params?.selectedCategory ?? route?.params?.categoryId ?? 'all';
  const [activeCatId, setActiveCatId] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList<any>>(null);
  const sidebarRef = useRef<FlatList<any>>(null);

  // Sidebar 72px, grid gets the rest
  const sidebarWidth = 72;
  const cardWidth = Math.floor((width - sidebarWidth - 24) / 2);

  const activeMeta = CATEGORY_META.find(c => c.id === activeCatId) ?? CATEGORY_META[0];

  // ── Auto-scroll sidebar to selected category on mount ──
  useEffect(() => {
    const catIndex = CATEGORY_META.findIndex(c => c.id === initialCategory);
    if (catIndex > 0 && sidebarRef.current) {
      setTimeout(() => {
        try {
          sidebarRef.current?.scrollToIndex({
            index: catIndex,
            animated: true,
            viewPosition: 0.3,
          });
        } catch {
          // fallback: scroll to offset
          sidebarRef.current?.scrollToOffset({
            offset: catIndex * SIDEBAR_ITEM_HEIGHT,
            animated: true,
          });
        }
      }, 300);
    }
  }, [initialCategory]);

  // ── Update active category when route params change ──
  useEffect(() => {
    const newCat = route?.params?.selectedCategory ?? route?.params?.categoryId;
    if (newCat && newCat !== activeCatId) {
      setActiveCatId(newCat);
      setSearchQuery('');
      listRef.current?.scrollToOffset({ offset: 0, animated: false });

      const catIndex = CATEGORY_META.findIndex(c => c.id === newCat);
      if (catIndex >= 0 && sidebarRef.current) {
        setTimeout(() => {
          try {
            sidebarRef.current?.scrollToIndex({
              index: catIndex,
              animated: true,
              viewPosition: 0.3,
            });
          } catch {
            sidebarRef.current?.scrollToOffset({
              offset: catIndex * SIDEBAR_ITEM_HEIGHT,
              animated: true,
            });
          }
        }, 100);
      }
    }
  }, [route?.params?.selectedCategory, route?.params?.categoryId]);

  const handleCatSelect = useCallback((catId: string) => {
    setActiveCatId(catId);
    setSearchQuery('');
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, []);

  // ── Filter by category first, then by search query ──
  const categoryProducts = useMemo(
    () => getProductsForCategory(products, activeCatId),
    [products, activeCatId],
  );

  const filteredProducts = useMemo(() => {
    if (!searchQuery.trim()) return categoryProducts;
    return filterProductsByQuery(categoryProducts, searchQuery);
  }, [categoryProducts, searchQuery]);

  const isSearching = searchQuery.trim().length > 0;

  const renderSidebarItem = ({ item }: any) => {
    const active = item.id === activeCatId;
    return (
      <TouchableOpacity
        onPress={() => handleCatSelect(item.id)}
        style={[styles.sideItem, active && styles.sideItemActive]}
        activeOpacity={0.75}
      >
        {active && <View style={styles.activeBar} />}
        <View style={[styles.sideImgWrap, active && styles.sideImgWrapActive]}>
          <Image
            source={{ uri: CAT_IMGS[item.id] ?? CAT_IMGS.all }}
            style={styles.sideImg}
          />
        </View>
        <Text
          style={[styles.sideText, active && styles.sideTextActive]}
          numberOfLines={2}
        >
          {item.shortLabel}
        </Text>
      </TouchableOpacity>
    );
  };

  const getItemLayout = useCallback((_: any, index: number) => ({
    length: SIDEBAR_ITEM_HEIGHT,
    offset: SIDEBAR_ITEM_HEIGHT * index,
    index,
  }), []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBack}>
          <Feather name="chevron-left" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {activeMeta.label}
        </Text>
        <View style={styles.headerRight} />
      </View>

      {/* INLINE SEARCH BAR */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Feather name="search" size={16} color="#9CA3AF" />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder={`Search in ${activeMeta.shortLabel}...`}
            placeholderTextColor="#9CA3AF"
            style={styles.searchInput}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <View style={styles.clearBtn}>
                <Feather name="x" size={12} color="#6B7280" />
              </View>
            </TouchableOpacity>
          )}
        </View>
        {isSearching && (
          <Text style={styles.searchResultCount}>
            {filteredProducts.length} result{filteredProducts.length !== 1 ? 's' : ''} found
          </Text>
        )}
      </View>

      <View style={styles.body}>

        {/* SIDEBAR */}
        <FlatList
          ref={sidebarRef}
          data={CATEGORY_META}
          keyExtractor={item => item.id}
          renderItem={renderSidebarItem}
          style={styles.sidebar}
          showsVerticalScrollIndicator={false}
          bounces={false}
          getItemLayout={getItemLayout}
          onScrollToIndexFailed={(info) => {
            // Fallback for scrollToIndex failure
            setTimeout(() => {
              sidebarRef.current?.scrollToOffset({
                offset: info.index * SIDEBAR_ITEM_HEIGHT,
                animated: true,
              });
            }, 100);
          }}
          ListFooterComponent={<View style={{ height: 90 + insets.bottom }} />}
        />

        {/* PRODUCT GRID — uses ProductCard component with full cart functionality */}
        {loading ? (
          <View style={styles.skeletonWrap}>
            {[0, 1, 2, 3].map(i => (
              <View key={i} style={{ width: cardWidth }}>
                <ProductCardSkeleton />
              </View>
            ))}
          </View>
        ) : filteredProducts.length === 0 ? (
          <View style={styles.emptyState}>
            <Feather name={isSearching ? 'search' : 'package'} size={40} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>
              {isSearching ? 'No results found' : 'Nothing here yet'}
            </Text>
            <Text style={styles.emptySub}>
              {isSearching ? `No products match "${searchQuery}"` : 'Try another category'}
            </Text>
            {isSearching && (
              <TouchableOpacity
                style={styles.clearSearchBtn}
                onPress={() => setSearchQuery('')}
              >
                <Text style={styles.clearSearchText}>Clear Search</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <FlatList
            ref={listRef}
            data={filteredProducts}
            keyExtractor={item => `cat-${item.id}`}
            numColumns={2}
            renderItem={({ item }) => (
              <View style={{ width: cardWidth, marginBottom: 8 }}>
                <ProductCard
                  item={item}
                  cardWidth={cardWidth}
                  onPress={() => navigation.navigate('ProductDetails', { product: item })}
                />
              </View>
            )}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.gridContent}
            columnWrapperStyle={styles.columnWrapper}
            initialNumToRender={6}
            maxToRenderPerBatch={6}
            windowSize={5}
            removeClippedSubviews
            ListFooterComponent={<View style={{ height: 90 + insets.bottom }} />}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

export default CategoryScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  /* HEADER */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  headerBack: {
    padding: 2,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
    marginLeft: 8,
  },
  headerRight: {
    flexDirection: 'row',
    gap: 12,
    width: 24,
  },

  /* INLINE SEARCH */
  searchContainer: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 12,
    height: 38,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    color: '#111827',
    paddingVertical: 0,
  },
  clearBtn: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchResultCount: {
    color: '#6B7280',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 6,
    marginLeft: 4,
  },

  /* BODY */
  body: {
    flex: 1,
    flexDirection: 'row',
  },

  /* SIDEBAR */
  sidebar: {
    width: 72,
    backgroundColor: '#F9FAFB',
    borderRightWidth: 1,
    borderRightColor: '#F3F4F6',
  },
  sideItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 2,
    minHeight: SIDEBAR_ITEM_HEIGHT,
    position: 'relative',
  },
  sideItemActive: {
    backgroundColor: '#FFFFFF',
  },
  activeBar: {
    position: 'absolute',
    left: 0,
    top: 8,
    bottom: 8,
    width: 3,
    backgroundColor: PRIMARY_COLOR,
    borderTopRightRadius: 3,
    borderBottomRightRadius: 3,
  },
  sideImgWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    overflow: 'hidden',
    backgroundColor: '#F3F4F6',
    marginBottom: 4,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  sideImgWrapActive: {
    borderColor: PRIMARY_COLOR,
  },
  sideImg: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  sideText: {
    fontSize: 9,
    fontWeight: '700',
    textAlign: 'center',
    color: '#6B7280',
    lineHeight: 12,
  },
  sideTextActive: {
    color: PRIMARY_COLOR,
    fontWeight: '900',
  },

  /* GRID */
  gridContent: {
    padding: 8,
    paddingBottom: 20,
  },
  columnWrapper: {
    gap: 8,
  },

  /* SKELETON / EMPTY */
  skeletonWrap: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    padding: 8,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
  },
  emptyTitle: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '800',
    marginTop: 12,
  },
  emptySub: {
    color: '#9CA3AF',
    fontSize: 13,
    marginTop: 4,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  clearSearchBtn: {
    marginTop: 16,
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  clearSearchText: {
    color: PRIMARY_COLOR,
    fontSize: 13,
    fontWeight: '700',
  },
});