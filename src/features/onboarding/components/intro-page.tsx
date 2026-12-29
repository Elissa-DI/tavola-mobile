import type { ComponentType } from 'react'
import { View } from 'react-native'
import { useAnimatedStyle, useDerivedValue, type SharedValue } from 'react-native-reanimated'

import { AnimatedView } from '@/components/motion/animated'
import { Text } from '@/components/ui'

import { ART_SIZE } from '../constants/art'
import type { ArtProps } from './art/layer'

export function IntroPage({
  title,
  body,
  art: Art,
  index,
  progress,
  active,
  width,
  top,
  artHeight,
}: {
  title: string
  body: string
  art: ComponentType<ArtProps>
  index: number
  progress: SharedValue<number>
  active: boolean
  width: number
  /** Free space above the drawing: status bar and the Skip row. */
  top: number
  artHeight: number
}) {
  const offset = useDerivedValue(() => progress.value - index)
  const words = useAnimatedStyle(() => ({
    opacity: Math.max(0, 1 - Math.abs(offset.value) * 1.6),
    transform: [{ translateX: -offset.value * 60 }],
  }))
  const scale = Math.min(1.35, artHeight / ART_SIZE, (width - 24) / ART_SIZE)

  return (
    <View
      style={{ width, paddingTop: top }}
      aria-hidden={!active}
      importantForAccessibility={active ? 'auto' : 'no-hide-descendants'}
      accessibilityElementsHidden={!active}
    >
      <View
        aria-hidden
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
        className="items-center justify-center"
        style={{ height: artHeight }}
      >
        <View className="h-80 w-80" style={{ transform: [{ scale }] }}>
          <Art offset={offset} active={active} />
        </View>
      </View>
      <AnimatedView
        style={words}
        className="w-full max-w-lg flex-1 justify-center gap-3 self-center px-7 pt-10"
      >
        <Text variant="hero" maxFontSizeMultiplier={1.3} className="text-[34px] leading-[40px]">
          {title}
        </Text>
        <Text tone="muted" maxFontSizeMultiplier={1.4}>
          {body}
        </Text>
      </AnimatedView>
    </View>
  )
}
