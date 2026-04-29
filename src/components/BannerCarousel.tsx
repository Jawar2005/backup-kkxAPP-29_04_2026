import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BANNER_DATA } from '../constants';

type BannerItem = (typeof BANNER_DATA)[number];

type BannerCarouselProps = {
  onBannerPress?: (banner: BannerItem) => void;
};

export const BannerCarousel = ({ onBannerPress }: BannerCarouselProps) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startAutoScroll = useCallback(() => {
    timerRef.current = setInterval(() => {
      setActiveIndex(prev => {
        const next = (prev + 1) % BANNER_DATA.length;
        flatListRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 4000);
  }, []);

  useEffect(() => {
    startAutoScroll();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [startAutoScroll]);

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems?.length > 0) {
      setActiveIndex(viewableItems[0].index ?? 0);
    }
  }).current;

  const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const renderBanner = ({ item }: { item: BannerItem }) => (
    <TouchableOpacity
      style={[styles.bannerCard, { backgroundColor: item.tint }]}
      activeOpacity={0.9}
      onPress={() => onBannerPress?.(item)}
    >
      <View style={styles.bannerCopy}>
        <Text style={[styles.bannerTitle, { color: item.accent }]}>{item.title}</Text>
        <Text style={styles.bannerSubtitle}>{item.subtitle}</Text>
        <View style={styles.bannerCta}>
          <Text style={styles.bannerCtaText}>{item.cta}</Text>
        </View>
      </View>
      <Image source={{ uri: item.image }} style={styles.bannerImage} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={BANNER_DATA}
        renderItem={renderBanner}
        keyExtractor={item => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        onScrollBeginDrag={() => {
          if (timerRef.current) clearInterval(timerRef.current);
        }}
        onScrollEndDrag={() => startAutoScroll()}
        getItemLayout={(_, index) => ({
          length: styles.bannerCard.width,
          offset: styles.bannerCard.width * index,
          index,
        })}
      />
      <View style={styles.dots}>
        {BANNER_DATA.map((_, index) => (
          <Animated.View
            key={index}
            style={[styles.dot, activeIndex === index && styles.dotActive]}
          />
        ))}
      </View>
    </View>
  );
};

import { Dimensions } from 'react-native';
const SCREEN_WIDTH = Dimensions.get('window').width;

const styles = StyleSheet.create({
  container: {
    marginBottom: 8,
  },
  bannerCard: {
    width: SCREEN_WIDTH - 28,
    marginHorizontal: 14,
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    overflow: 'hidden',
    alignItems: 'center',
  },
  bannerCopy: {
    flex: 1,
    paddingRight: 12,
  },
  bannerTitle: {
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  bannerSubtitle: {
    fontSize: 13,
    lineHeight: 19,
    color: '#4B5563',
    marginBottom: 12,
  },
  bannerCta: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  bannerCtaText: {
    color: '#111827',
    fontSize: 13,
    fontWeight: '800',
  },
  bannerImage: {
    width: 110,
    height: 110,
    borderRadius: 22,
    alignSelf: 'flex-end',
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#D1D5DB',
  },
  dotActive: {
    width: 20,
    backgroundColor: '#22C55E',
    borderRadius: 4,
  },
});
