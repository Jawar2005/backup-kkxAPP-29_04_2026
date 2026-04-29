import React, { createContext, useContext, useRef, useCallback } from 'react';
import { Animated } from 'react-native';

const TAB_BAR_BASE_HEIGHT = 56;

type UIAnimationContextType = {
  tabBarTranslateY: Animated.Value;
  setTabBarVisible: (visible: boolean) => void;
};

const UIAnimationContext = createContext<UIAnimationContextType | undefined>(undefined);

export const UIAnimationProvider = ({ children }: { children: React.ReactNode }) => {
  const tabBarTranslateY = useRef(new Animated.Value(0)).current;
  const isVisible = useRef(true);

  const setTabBarVisible = useCallback((visible: boolean) => {
    if (isVisible.current === visible) return;
    isVisible.current = visible;

    // Slide tab bar fully off-screen (height + extra safety margin)
    Animated.spring(tabBarTranslateY, {
      toValue: visible ? 0 : TAB_BAR_BASE_HEIGHT + 50,
      useNativeDriver: true,
      tension: 80,
      friction: 12,
    }).start();
  }, [tabBarTranslateY]);

  return (
    <UIAnimationContext.Provider value={{ tabBarTranslateY, setTabBarVisible }}>
      {children}
    </UIAnimationContext.Provider>
  );
};

export const useUIAnimation = () => {
  const context = useContext(UIAnimationContext);
  if (!context) {
    throw new Error('useUIAnimation must be used within a UIAnimationProvider');
  }
  return context;
};

export { TAB_BAR_BASE_HEIGHT };
