import { useEffect } from 'react'
import {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated'

import { AnimatedView } from '@/components/motion/animated'
import { cn } from '@/lib/cn'

/** The shape of what is loading. The app never shows a full-screen spinner. */
export function Skeleton({ className }: { className?: string }) {
  const still = useReducedMotion()
  const opacity = useSharedValue(1)
  useEffect(() => {
    if (!still) opacity.set(withRepeat(withTiming(0.45, { duration: 800 }), -1, true))
  }, [opacity, still])
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }))
  return (
    <AnimatedView
      aria-hidden
      style={style}
      className={cn('h-4 rounded-2xl bg-muted-foreground/15', className)}
    />
  )
}

/** Card-shaped placeholders for a list. */
export function SkeletonList({ rows = 4, className }: { rows?: number; className?: string }) {
  return Array.from({ length: rows }, (_, i) => (
    <Skeleton key={i} className={cn('mb-3 h-28 rounded-3xl', className)} />
  ))
}
