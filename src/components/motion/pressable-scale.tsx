import type { PressableProps } from 'react-native'
import { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'

import { haptics } from '@/lib/haptics'

import { AnimatedPressable } from './animated'

const SPRING = { damping: 18, stiffness: 320 }

export interface PressableScaleProps extends PressableProps {
  className?: string
  /** How far it sinks when pressed. */
  scaleTo?: number
  haptic?: boolean
}

/** A press that gives way under the finger. The base of everything tappable. */
export function PressableScale({
  scaleTo = 0.97,
  haptic = true,
  onPress,
  onPressIn,
  onPressOut,
  style,
  ...props
}: PressableScaleProps) {
  const scale = useSharedValue(1)
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }))

  return (
    <AnimatedPressable
      accessibilityRole="button"
      style={[animated, style as object]}
      onPressIn={(event) => {
        scale.set(withSpring(scaleTo, SPRING))
        onPressIn?.(event)
      }}
      onPressOut={(event) => {
        scale.set(withSpring(1, SPRING))
        onPressOut?.(event)
      }}
      onPress={
        onPress
          ? (event) => {
              if (haptic) haptics.tap()
              onPress(event)
            }
          : undefined
      }
      {...props}
    />
  )
}
