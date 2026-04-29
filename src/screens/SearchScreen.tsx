import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useProducts } from '../store/ProductContext';
import { PRIMARY_COLOR, FILTER_PRESETS } from '../constants';
import { ProductCard } from '../components/ProductCard';
import { EmptyState } from '../components/EmptyState';
import { FilterModal } from '../components/FilterModal';
import { filterProductsByQuery } from '../utils/shopHelpers';

const RECENT_KEY = 'kkx_recent_searches';
const MAX_RECENT = 8;

const TRENDING = [
  { label: 'Mango 🥭', q: 'Mango' },
  { label: 'Tomato 🍅', q: 'Tomato' },
  { label: 'Spinach 🥬', q: 'Spinach' },
  { label: 'Avocado 🥑', q: 'Avocado' },
  { label: 'Banana 🍌', q: 'Banana' },
  { label: 'Organic 🌱', q: 'Organic' },
  { label: 'Fresh Fruits 🍎', q: 'fresh-fruits' },
  { label: 'Exotics 🫐', q: 'exotic' },
];

const QUICK_SORTS = [
  { id: 'relevance', label: 'Relevance' },
  { id: 'price_low', label: 'Price ↑' },
  { id: 'price_high', label: 'Price ↓' },
  { id: 'discount', label: 'Discount' },
];

const SearchScreen = ({ navigation }: any) => {
  const { products } = useProducts();
  const [query, setQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [filterVisible, setFilterVisible] = useState(false);
  const [selectedSort, setSelectedSort] = useState('relevance');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedPriceFilter, setSelectedPriceFilter] = useState<string | null>(null);

  React.useEffect(() => {
    AsyncStorage.getItem(RECENT_KEY).then(data => {
      if (data) {
        try {
          const parsed = JSON.parse(data);
          if (Array.isArray(parsed)) {
            setRecentSearches(parsed);
          }
        } catch {
          // ignore
        }
      }
    }).catch(() => {});
  }, []);

  const saveRecentSearch = useCallback(async (term: string) => {
    try {
      const trimmed = (term ?? '').trim();
      if (!trimmed) { return; }
      const updated = [trimmed, ...recentSearches.filter(s => s !== trimmed)].slice(0, MAX_RECENT);
      setRecentSearches(updated);
      await AsyncStorage.setItem(RECENT_KEY, JSON.stringify(updated));
    } catch {
      // silently ignore storage errors
    }
  }, [recentSearches]);

  const clearRecent = useCallback(async () => {
    setRecentSearches([]);
    try {
      await AsyncStorage.removeItem(RECENT_KEY);
    } catch {
      // ignore
    }
  }, []);

  const filteredProducts = useMemo(() => {
    try {
      const safeProducts = Array.isArray(products) ? products : [];
      const safeQuery = String(query ?? '').trim();

      let results = filterProductsByQuery(safeProducts, safeQuery);

      if (selectedCategories.length > 0) {
        results = results.filter(p => p && selectedCategories.includes(p.category));
      }
      if (selectedPriceFilter) {
        const preset = FILTER_PRESETS.find(f => f.id === selectedPriceFilter);
        if (preset) {
          results = results.filter(p => p && p.price >= preset.minPrice && p.price <= preset.maxPrice);
        }
      }

      switch (selectedSort) {
        case 'price_low':
          results = [...results].sort((a, b) => (a?.price ?? 0) - (b?.price ?? 0)); break;
        case 'price_high':
          results = [...results].sort((a, b) => (b?.price ?? 0) - (a?.price ?? 0)); break;
        case 'discount':
          results = [...results].sort((a, b) => {
            const ad = ((a?.oldPrice ?? a?.price ?? 0)) - (a?.price ?? 0);
            const bd = ((b?.oldPrice ?? b?.price ?? 0)) - (b?.price ?? 0);
            return bd - ad;
          }); break;
        case 'name_asc':
          results = [...results].sort((a, b) => (a?.name ?? '').localeCompare(b?.name ?? '')); break;
      }
      return results;
    } catch (e) {
      console.warn('Filter error', e);
      return Array.isArray(products) ? products : [];
    }
  }, [products, query, selectedCategories, selectedPriceFilter, selectedSort]);

  const hasQuery = (query ?? '').trim().length > 0;
  const activeFilterCount =
    (selectedSort !== 'relevance' ? 1 : 0) +
    selectedCategories.length +
    (selectedPriceFilter ? 1 : 0);
  const hasFilters = activeFilterCount > 0;

  const handleSubmitSearch = useCallback(() => {
    try {
      const trimmed = (query ?? '').trim();
      if (trimmed) {
        saveRecentSearch(trimmed);
      }
      Keyboard.dismiss();
    } catch {
      // prevent crash on submit
    }
  }, [query, saveRecentSearch]);

  const executeSearch = useCallback((term: string) => {
    try {
      setQuery(term ?? '');
      saveRecentSearch(term ?? '');
    } catch {
      // prevent crash
    }
  }, [saveRecentSearch]);

  const clearAllFilters = () => {
    setSelectedSort('relevance');
    setSelectedCategories([]);
    setSelectedPriceFilter(null);
  };

  const navigateToProduct = useCallback((product: any) => {
    try {
      if (product) {
        saveRecentSearch(query);
        navigation.navigate('ProductDetails', { product });
      }
    } catch {
      // prevent navigation crash
    }
  }, [navigation, query, saveRecentSearch]);

  return (
    <SafeAreaView style={styles.container}>
      {/* ── Search header ── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color="#111827" />
        </TouchableOpacity>
        <View style={styles.searchBox}>
          <Feather name="search" size={16} color="#9CA3AF" />
          <TextInput
            value={query}
            onChangeText={(text) => setQuery(text ?? '')}
            placeholder="Search veggies, fruits, more..."
            placeholderTextColor="#9CA3AF"
            style={styles.searchInput}
            autoFocus
            blurOnSubmit={false}
            onSubmitEditing={handleSubmitSearch}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity
              onPress={() => setQuery('')}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <View style={styles.clearBtn}>
                <Feather name="x" size={12} color="#6B7280" />
              </View>
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={[styles.filterBtn, hasFilters && styles.filterBtnActive]}
          onPress={() => setFilterVisible(true)}
        >
          <Feather name="sliders" size={16} color={hasFilters ? '#fff' : '#374151'} />
          {hasFilters && (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* ── Quick sort chips ── */}
      {(hasQuery || hasFilters) && (
        <View style={styles.sortBar}>
          {QUICK_SORTS.map(s => (
            <TouchableOpacity
              key={s.id}
              style={[styles.sortChip, selectedSort === s.id && styles.sortChipActive]}
              onPress={() => setSelectedSort(selectedSort === s.id ? 'relevance' : s.id)}
            >
              <Text style={[styles.sortChipText, selectedSort === s.id && styles.sortChipTextActive]}>
                {s.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* ── Results count bar ── */}
      {(hasQuery || hasFilters) && (
        <View style={styles.resultsBar}>
          <Text style={styles.resultsText}>
            {filteredProducts.length} result{filteredProducts.length !== 1 ? 's' : ''}
            {hasQuery ? ` for "${query}"` : ''}
          </Text>
          {hasFilters && (
            <TouchableOpacity onPress={clearAllFilters}>
              <Text style={styles.clearFilters}>Clear all</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* ── Empty query → show suggestions ── */}
      {!hasQuery && !hasFilters ? (
        <FlatList
          data={[]}
          renderItem={() => null}
          showsVerticalScrollIndicator={false}
          keyExtractor={() => 'empty'}
          ListHeaderComponent={
            <View style={styles.suggestions}>
              {/* Recent searches */}
              {recentSearches.length > 0 && (
                <View style={styles.section}>
                  <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Recent</Text>
                    <TouchableOpacity onPress={clearRecent}>
                      <Text style={styles.clearText}>Clear all</Text>
                    </TouchableOpacity>
                  </View>
                  <View style={styles.chipGroup}>
                    {recentSearches.map((term, i) => (
                      <TouchableOpacity
                        key={`${term}-${i}`}
                        style={styles.recentChip}
                        onPress={() => executeSearch(term)}
                      >
                        <Feather name="clock" size={12} color="#9CA3AF" />
                        <Text style={styles.recentChipText}>{term}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              {/* Trending */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>🔥 Trending searches</Text>
                <View style={styles.chipGroup}>
                  {TRENDING.map(t => (
                    <TouchableOpacity
                      key={t.q}
                      style={styles.trendingChip}
                      onPress={() => executeSearch(t.q)}
                    >
                      <Text style={styles.trendingChipText}>{t.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          }
        />
      ) : (
        <FlatList
          data={filteredProducts}
          keyExtractor={item => String(item?.id ?? Math.random())}
          numColumns={2}
          columnWrapperStyle={styles.columnWrap}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={styles.gridItem}>
              <ProductCard
                item={item}
                onPress={() => navigateToProduct(item)}
              />
            </View>
          )}
          ListEmptyComponent={
            <EmptyState
              icon="search"
              title="No results found"
              subtitle={`We couldn't find "${query}". Try something different.`}
            />
          }
        />
      )}

      <FilterModal
        visible={filterVisible}
        onClose={() => setFilterVisible(false)}
        selectedSort={selectedSort}
        selectedCategories={selectedCategories}
        selectedPriceFilter={selectedPriceFilter}
        onApply={(sort, cats, price) => {
          try {
            setSelectedSort(sort ?? 'relevance');
            setSelectedCategories(Array.isArray(cats) ? cats : []);
            setSelectedPriceFilter(price ?? null);
          } catch {
            // prevent crash
          }
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    gap: 8,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
    fontWeight: '500',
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
  filterBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterBtnActive: {
    backgroundColor: PRIMARY_COLOR,
    borderColor: PRIMARY_COLOR,
  },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#F43F5E',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  filterBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '900',
  },
  /* Sort bar */
  sortBar: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  sortChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  sortChipActive: {
    backgroundColor: '#F0FDF4',
    borderColor: PRIMARY_COLOR,
  },
  sortChipText: {
    color: '#6B7280',
    fontSize: 12,
    fontWeight: '600',
  },
  sortChipTextActive: {
    color: PRIMARY_COLOR,
    fontWeight: '800',
  },
  /* Results bar */
  resultsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  resultsText: {
    color: '#6B7280',
    fontSize: 12,
    fontWeight: '600',
  },
  clearFilters: {
    color: '#F43F5E',
    fontSize: 12,
    fontWeight: '700',
  },
  /* Suggestions */
  suggestions: {
    paddingHorizontal: 14,
    paddingTop: 14,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '800',
  },
  clearText: {
    color: '#F43F5E',
    fontSize: 12,
    fontWeight: '700',
  },
  chipGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  recentChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  recentChipText: {
    color: '#374151',
    fontSize: 12,
    fontWeight: '600',
  },
  trendingChip: {
    backgroundColor: '#F0FDF4',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  trendingChipText: {
    color: '#15803D',
    fontSize: 12,
    fontWeight: '700',
  },
  /* Grid */
  columnWrap: {
    paddingHorizontal: 10,
    gap: 8,
    marginBottom: 2,
  },
  listContent: {
    paddingVertical: 8,
    paddingBottom: 100,
  },
  gridItem: {
    flex: 1,
  },
});

export default SearchScreen;
