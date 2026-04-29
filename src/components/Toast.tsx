import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';

type ToastProps = {
  visible: boolean;
  message: string;
  type?: 'success' | 'info' | 'error';
  duration?: number;
  onHide?: () => void;
};

const COLORS = {
  success: { bg: '#ECFDF3', text: '#0F7A34', icon: 'check-circle' },
  info: { bg: '#F0FDF4', text: '#15803D', icon: 'info' },
  error: { bg: '#FEF2F2', text: '#DC2626', icon: 'alert-circle' },
};

export const Toast = ({ visible, message, type = 'success', duration = 2500, onHide }: ToastProps) => {
  const translateY = useRef(new Animated.Value(100)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const config = COLORS[type];

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(translateY, { toValue: 0, useNativeDriver: true, tension: 80, friction: 10 }),
        Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
      ]).start();

      const timer = setTimeout(() => {
        Animated.parallel([
          Animated.timing(translateY, { toValue: 100, duration: 300, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
        ]).start(() => onHide?.());
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [visible, duration, translateY, opacity, onHide]);

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        { backgroundColor: config.bg, transform: [{ translateY }], opacity },
      ]}
    >
      <Feather name={config.icon as any} size={18} color={config.text} />
      <Text style={[styles.text, { color: config.text }]}>{message}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 90,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    elevation: 0,
    shadowColor: '#000',
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
  },
  text: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
  },
});
