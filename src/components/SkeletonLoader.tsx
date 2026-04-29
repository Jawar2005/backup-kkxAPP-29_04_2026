import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, StyleSheet, View } from 'react-native';
import { SKELETON_COLOR } from '../constants';

const { width: SW } = Dimensions.get('window');
const CARD_W_HOME = 140;

type SkeletonLoaderProps = {
  width: number | string;
  height?: number | string;
  borderRadius?: number;
  style?: any;
};

export const SkeletonLoader = ({ width, height, borderRadius = 12, style }: SkeletonLoaderProps) => {
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.timing(shimmer, { toValue: 0, duration: 900, useNativeDriver: true }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [shimmer]);

  const opacity = shimmer.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.75] });

  return (
    <Animated.View
      style={[styles.skeleton, { width: width as any, height: height as any, borderRadius, opacity }, style]}
    />
  );
};

/* Matches ProductCard shape: square image + info area below */
export const ProductCardSkeleton = () => (
  <View style={styles.card}>
    {/* Square image area */}
    <SkeletonLoader width="100%" borderRadius={0} style={{ aspectRatio: 1 }} />
    {/* Info area */}
    <View style={styles.body}>
      <SkeletonLoader width="55%" height={12} borderRadius={4} />
      <SkeletonLoader width="35%" height={10} borderRadius={4} style={styles.mt6} />
      <SkeletonLoader width="75%" height={12} borderRadius={4} style={styles.mt6} />
      <SkeletonLoader width="50%" height={10} borderRadius={4} style={styles.mt6} />
    </View>
  </View>
);

export const BannerSkeleton = () => (
  <View style={styles.bannerWrap}>
    <SkeletonLoader width="100%" height={130} borderRadius={18} />
  </View>
);

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: SKELETON_COLOR,
  },
  card: {
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  body: {
    padding: 8,
    paddingBottom: 10,
  },
  mt6: { marginTop: 6 },
  bannerWrap: {
    marginHorizontal: 14,
    marginBottom: 8,
  },
});
