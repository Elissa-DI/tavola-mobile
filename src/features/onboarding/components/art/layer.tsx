import type { ReactNode } from 'react'
import { useAnimatedStyle, type SharedValue } from 'react-native-reanimated'

import { AnimatedView } from '@/components/motion/animated'

export interface ArtProps {
  /** 0 when the page is in the middle, -1 and 1 when it is one page away. */
  offset: SharedValue<number>
  /** True for the page on screen: only that one moves on its own. */
  active: boolean
}

/** One plane of a drawing. A larger depth travels further, so it looks closer. */
export function Layer({
  offset,
  depth,
  turn = 0,
  className,
  children,
}: {
  offset: SharedValue<number>
  depth: number
  /** Degrees it turns while the page leaves. */
  turn?: number
  className?: string
  children: ReactNode
}) {
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: -offset.value * depth }, { rotate: `${-offset.value * turn}deg` }],
  }))
  return (
    <AnimatedView style={style} className={className}>
      {children}
    </AnimatedView>
  )
}
