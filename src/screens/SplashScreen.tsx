import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Image,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import AuthService from '../services/AuthService';

const PRIMARY = '#22C55E';
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const FloatingEmoji = ({
  emoji,
  delay,
  startX,
  startY,
  size,
}: {
  emoji: string;
  delay: number;
  startX: number;
  startY: number;
  size: number;
}) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 0.5, duration: 600, useNativeDriver: true }),
        Animated.spring(scale, { toValue: 1, tension: 40, friction: 6, useNativeDriver: true }),
      ]).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(translateY, { toValue: -12, duration: 1800, useNativeDriver: true }),
          Animated.timing(translateY, { toValue: 0, duration: 1800, useNativeDriver: true }),
        ])
      ).start();
    }, delay);

    return () => clearTimeout(timer);
  }, [opacity, translateY, scale, delay]);

  return (
    <Animated.View
      style={[
        styles.floatingEmoji,
        {
          left: startX,
          top: startY,
          opacity,
          transform: [{ translateY }, { scale }],
        },
      ]}
    >
      <Text style={{ fontSize: size }}>{emoji}</Text>
    </Animated.View>
  );
};

const SplashScreen = ({ navigation }: any) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.6)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const taglineSlide = useRef(new Animated.Value(30)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const glowScale = useRef(new Animated.Value(0.3)).current;
  const glowOpacity = useRef(new Animated.Value(0)).current;
  const progressWidth = useRef(new Animated.Value(0)).current;
  const versionOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Phase 1: Glow expands
    Animated.parallel([
      Animated.timing(glowScale, {
        toValue: 1.2,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(glowOpacity, {
        toValue: 0.6,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    // Phase 2: Logo fades + bounces in
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 6,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Pulse ring
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.25, duration: 1000, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
        ])
      ).start();

      // Tagline slides up
      Animated.parallel([
        Animated.spring(taglineSlide, { toValue: 0, tension: 60, friction: 8, useNativeDriver: true }),
        Animated.timing(taglineOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
      ]).start();
    });

    // Progress bar
    Animated.timing(progressWidth, {
      toValue: 1,
      duration: 2500,
      useNativeDriver: false,
    }).start();

    // Version text
    setTimeout(() => {
      Animated.timing(versionOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
    }, 800);

    const timer = setTimeout(() => {
      // Check if user is already signed in (session persisted by Firebase)
      const currentUser = AuthService.getCurrentUser();
      if (currentUser) {
        navigation.replace('MainTabs');
      } else {
        navigation.replace('Login');
      }
    }, 3000);
    return () => clearTimeout(timer);
  }, [fadeAnim, scaleAnim, pulseAnim, taglineSlide, taglineOpacity, glowScale, glowOpacity, progressWidth, versionOpacity, navigation]);

  return (
    <View style={styles.container}>
      {/* Gradient background layers */}
      <View style={styles.bgGradientTop} />
      <View style={styles.bgGradientBottom} />

      {/* Floating emojis */}
      <FloatingEmoji emoji="🥬" delay={200} startX={SCREEN_WIDTH * 0.1} startY={SCREEN_HEIGHT * 0.15} size={28} />
      <FloatingEmoji emoji="🍅" delay={400} startX={SCREEN_WIDTH * 0.78} startY={SCREEN_HEIGHT * 0.12} size={24} />
      <FloatingEmoji emoji="🥕" delay={600} startX={SCREEN_WIDTH * 0.15} startY={SCREEN_HEIGHT * 0.72} size={26} />
      <FloatingEmoji emoji="🍋" delay={300} startX={SCREEN_WIDTH * 0.82} startY={SCREEN_HEIGHT * 0.7} size={22} />
      <FloatingEmoji emoji="🌽" delay={500} startX={SCREEN_WIDTH * 0.05} startY={SCREEN_HEIGHT * 0.45} size={20} />
      <FloatingEmoji emoji="🍇" delay={700} startX={SCREEN_WIDTH * 0.88} startY={SCREEN_HEIGHT * 0.42} size={22} />

      {/* Background glow */}
      <Animated.View
        style={[
          styles.glowCircle,
          { transform: [{ scale: glowScale }], opacity: glowOpacity },
        ]}
      />

      {/* Pulse ring */}
      <Animated.View
        style={[
          styles.pulseRing,
          { transform: [{ scale: pulseAnim }], opacity: fadeAnim },
        ]}
      />

      {/* Logo */}
      <Animated.View
        style={[
          styles.logoWrap,
          { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
        ]}
      >
        <View style={styles.logoCircle}>
          <Image
            source={require('../../assets/kkx.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>
      </Animated.View>

      {/* Tagline */}
      <Animated.View
        style={[
          styles.taglineWrap,
          { opacity: taglineOpacity, transform: [{ translateY: taglineSlide }] },
        ]}
      >
        <Text style={styles.brandName}>Kaikari Xpress</Text>
        <Text style={styles.tagline}>Fresh to your door in minutes 🌿</Text>
        <View style={styles.deliveryBadge}>
          <View style={styles.deliveryDot} />
          <Text style={styles.deliveryText}>10-min delivery</Text>
        </View>
      </Animated.View>

      {/* Bottom section */}
      <View style={styles.bottomSection}>
        {/* Progress bar */}
        <View style={styles.progressBarContainer}>
          <Animated.View
            style={[
              styles.progressBarFill,
              {
                width: progressWidth.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>

        {/* Version text */}
        <Animated.View style={{ opacity: versionOpacity }}>
          <Text style={styles.versionText}>v2.0 · Made with ❤️ in India</Text>
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bgGradientTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: SCREEN_HEIGHT * 0.4,
    backgroundColor: '#F0FDF4',
    opacity: 0.7,
  },
  bgGradientBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: SCREEN_HEIGHT * 0.25,
    backgroundColor: '#F0FDF4',
    opacity: 0.3,
  },
  floatingEmoji: {
    position: 'absolute',
    zIndex: 1,
  },
  glowCircle: {
    position: 'absolute',
    width: 360,
    height: 360,
    borderRadius: 180,
    backgroundColor: '#DCFCE7',
  },
  pulseRing: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 2.5,
    borderColor: '#86EFAC',
  },
  logoWrap: {
    alignItems: 'center',
    marginBottom: 28,
  },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 36,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#BBF7D0',
    shadowColor: PRIMARY,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  logo: {
    width: 88,
    height: 88,
  },
  taglineWrap: {
    alignItems: 'center',
    marginTop: 4,
  },
  brandName: {
    color: '#111827',
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  tagline: {
    color: '#6B7280',
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 16,
  },
  deliveryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1.5,
    borderColor: '#BBF7D0',
    gap: 8,
  },
  deliveryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: PRIMARY,
  },
  deliveryText: {
    color: PRIMARY,
    fontSize: 13,
    fontWeight: '800',
  },
  bottomSection: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  progressBarContainer: {
    width: '100%',
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 16,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: PRIMARY,
    borderRadius: 2,
  },
  versionText: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '600',
  },
});

export default SplashScreen;
