import { useRef } from 'react';
import { Animated, Pressable } from 'react-native';

/**
 * Drop-in replacement for TouchableOpacity on primary action buttons.
 * Scales down to 0.96 on press and springs back on release.
 */
export default function AnimatedPressable({ onPress, style, children, disabled }) {
  const scale = useRef(new Animated.Value(1)).current;

  return (
    <Pressable
      onPressIn={() => {
        Animated.spring(scale, { toValue: 0.96, damping: 15, useNativeDriver: true }).start();
      }}
      onPressOut={() => {
        Animated.spring(scale, { toValue: 1, damping: 12, useNativeDriver: true }).start();
      }}
      onPress={onPress}
      disabled={disabled}
    >
      <Animated.View style={[{ transform: [{ scale }] }, style]}>{children}</Animated.View>
    </Pressable>
  );
}
