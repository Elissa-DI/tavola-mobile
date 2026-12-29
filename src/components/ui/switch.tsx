import { useEffect } from 'react'
import { Pressable, View } from 'react-native'
import { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'

import { AnimatedView } from '@/components/motion/animated'
import { cn } from '@/lib/cn'
import { haptics } from '@/lib/haptics'

const TRAVEL = 22

export function Switch({
  value,
  onChange,
  label,
  disabled,
}: {
  value: boolean
  onChange: (value: boolean) => void
  label: string
  disabled?: boolean
}) {
  const x = useSharedValue(value ? TRAVEL : 0)
  useEffect(() => {
    x.set(withSpring(value ? TRAVEL : 0, { damping: 20, stiffness: 260 }))
  }, [value, x])
  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }))

  return (
    <Pressable
      hitSlop={8}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled }}
      onPress={() => {
        haptics.select()
        onChange(!value)
      }}
      className={cn(disabled && 'opacity-50')}
    >
      <View
        className={cn(
          'h-8 w-[54px] justify-center rounded-full px-1',
          value ? 'bg-primary' : 'bg-muted-foreground/30',
        )}
      >
        <AnimatedView style={thumb} className="h-6 w-6 rounded-full bg-white shadow-sm" />
      </View>
    </Pressable>
  )
}
