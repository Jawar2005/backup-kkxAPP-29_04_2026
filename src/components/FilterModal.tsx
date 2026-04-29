import React, { useEffect, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { PRIMARY_COLOR, SORT_OPTIONS, FILTER_PRESETS } from '../constants';
import { CATEGORY_META } from '../utils/shopHelpers';

type FilterModalProps = {
  visible: boolean;
  onClose: () => void;
  selectedSort: string;
  selectedCategories: string[];
  selectedPriceFilter: string | null;
  onApply: (sort: string, categories: string[], priceFilter: string | null) => void;
};

export const FilterModal = ({
  visible,
  onClose,
  selectedSort: parentSort,
  selectedCategories: parentCategories,
  selectedPriceFilter: parentPrice,
  onApply,
}: FilterModalProps) => {
  const [sort, setSort] = useState(parentSort ?? 'relevance');
  const [categories, setCategories] = useState<string[]>(parentCategories ?? []);
  const [priceFilter, setPriceFilter] = useState<string | null>(parentPrice ?? null);

  // ── FIX: Re-sync internal state from parent every time modal opens ──
  useEffect(() => {
    if (visible) {
      setSort(parentSort ?? 'relevance');
      setCategories(Array.isArray(parentCategories) ? [...parentCategories] : []);
      setPriceFilter(parentPrice ?? null);
    }
  }, [visible, parentSort, parentCategories, parentPrice]);

  const toggleCategory = (id: string) => {
    if (!id) return;
    setCategories(prev => {
      const safePrev = Array.isArray(prev) ? prev : [];
      return safePrev.includes(id) ? safePrev.filter(c => c !== id) : [...safePrev, id];
    });
  };

  const safeCategories = Array.isArray(categories) ? categories : [];

  const activeCount =
    (sort !== 'relevance' ? 1 : 0) +
    safeCategories.length +
    (priceFilter ? 1 : 0);

  const handleApply = () => {
    try {
      onApply(sort ?? 'relevance', safeCategories, priceFilter);
    } catch (e) {
      console.warn('Filter apply error', e);
    }
    try {
      onClose();
    } catch {
      // prevent close crash
    }
  };

  const handleReset = () => {
    setSort('relevance');
    setCategories([]);
    setPriceFilter(null);
  };

  // Safely filter category meta — guard against missing properties
  const safeCategoryMeta = Array.isArray(CATEGORY_META)
    ? CATEGORY_META.filter(c => c && c.id && c.id !== 'all' && c.shortLabel)
    : [];

  const safeSortOptions = Array.isArray(SORT_OPTIONS) ? SORT_OPTIONS : [];
  const safeFilterPresets = Array.isArray(FILTER_PRESETS) ? FILTER_PRESETS : [];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Text style={styles.title}>Sort & Filter</Text>
              {activeCount > 0 && (
                <View style={styles.countBadge}>
                  <Text style={styles.countBadgeText}>{activeCount}</Text>
                </View>
              )}
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Feather name="x" size={20} color="#111827" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
            {/* Sort */}
            <Text style={styles.sectionTitle}>Sort by</Text>
            <View style={styles.chipGroup}>
              {safeSortOptions.map(option => (
                <TouchableOpacity
                  key={option.id}
                  style={[styles.chip, sort === option.id && styles.chipActive]}
                  onPress={() => setSort(option.id)}
                >
                  {sort === option.id && (
                    <Feather name="check" size={12} color={PRIMARY_COLOR} style={{ marginRight: 4 }} />
                  )}
                  <Text style={[styles.chipText, sort === option.id && styles.chipTextActive]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.separator} />

            {/* Price Range */}
            <Text style={styles.sectionTitle}>Price range</Text>
            <View style={styles.chipGroup}>
              {safeFilterPresets.map(preset => (
                <TouchableOpacity
                  key={preset.id}
                  style={[styles.chip, priceFilter === preset.id && styles.chipActive]}
                  onPress={() => setPriceFilter(prev => prev === preset.id ? null : preset.id)}
                >
                  {priceFilter === preset.id && (
                    <Feather name="check" size={12} color={PRIMARY_COLOR} style={{ marginRight: 4 }} />
                  )}
                  <Text style={[styles.chipText, priceFilter === preset.id && styles.chipTextActive]}>
                    {preset.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.separator} />

            {/* Category */}
            <Text style={styles.sectionTitle}>Category</Text>
            <View style={styles.chipGroup}>
              {safeCategoryMeta.map(cat => (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.chip, safeCategories.includes(cat.id) && styles.chipActive]}
                  onPress={() => toggleCategory(cat.id)}
                >
                  {safeCategories.includes(cat.id) && (
                    <Feather name="check" size={12} color={PRIMARY_COLOR} style={{ marginRight: 4 }} />
                  )}
                  <Text style={[styles.chipText, safeCategories.includes(cat.id) && styles.chipTextActive]}>
                    {cat.shortLabel}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          {/* Footer */}
          <View style={styles.footer}>
            <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
              <Feather name="refresh-cw" size={14} color="#5D5273" />
              <Text style={styles.resetText}>Reset</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.applyButton} onPress={handleApply}>
              <Text style={styles.applyText}>
                Apply{activeCount > 0 ? ` (${activeCount})` : ''}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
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
    gap: 8,
  },
  title: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '800',
  },
  countBadge: {
    backgroundColor: PRIMARY_COLOR,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  countBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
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
    paddingBottom: 10,
  },
  sectionTitle: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 12,
  },
  separator: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 16,
  },
  chipGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipActive: {
    borderColor: PRIMARY_COLOR,
    backgroundColor: '#F0FDF4',
  },
  chipText: {
    color: '#6B7280',
    fontSize: 13,
    fontWeight: '600',
  },
  chipTextActive: {
    color: PRIMARY_COLOR,
    fontWeight: '800',
  },
  footer: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  resetButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 14,
    backgroundColor: '#F3F4F6',
    paddingVertical: 14,
  },
  resetText: {
    color: '#5D5273',
    fontWeight: '800',
    fontSize: 14,
  },
  applyButton: {
    flex: 2,
    borderRadius: 14,
    backgroundColor: PRIMARY_COLOR,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
});
