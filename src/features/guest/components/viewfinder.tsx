import { LinearGradient } from 'expo-linear-gradient'
import { useEffect } from 'react'
import { View } from 'react-native'
import {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated'

import { AnimatedView } from '@/components/motion/animated'
import { cn } from '@/lib/cn'

const SIZE = 264
const BEAM = ['rgba(248,231,201,0)', 'rgba(248,231,201,0.45)', 'rgba(248,231,201,0)'] as const
const FILL = { flex: 1 } as const

const CORNERS = [
  'left-0 top-0 rounded-tl-4xl border-l-4 border-t-4',
  'right-0 top-0 rounded-tr-4xl border-r-4 border-t-4',
  'bottom-0 left-0 rounded-bl-4xl border-b-4 border-l-4',
  'bottom-0 right-0 rounded-br-4xl border-b-4 border-r-4',
]

/** The window of the scanner. It closes in on a code that was found. */
export function Viewfinder({ found }: { found: boolean }) {
  const still = useReducedMotion()
  const beam = useSharedValue(0)
  const grip = useSharedValue(0)

  useEffect(() => {
    if (still || found) return
    beam.set(
      withRepeat(withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.quad) }), -1, true),
    )
    return () => cancelAnimation(beam)
  }, [beam, found, still])
  useEffect(() => {
    grip.set(withSpring(found ? 1 : 0, { damping: 14, stiffness: 180 }))
  }, [found, grip])

  const frame = useAnimatedStyle(() => ({ transform: [{ scale: 1 - grip.value * 0.12 }] }))
  const line = useAnimatedStyle(() => ({
    transform: [{ translateY: beam.value * (SIZE - 64) }],
  }))

  return (
    <View aria-hidden className="flex-row">
      <View className="flex-1 bg-black/60" />
      <View style={{ width: SIZE, height: SIZE }}>
        <AnimatedView style={frame} className="absolute inset-0">
          {CORNERS.map((corner) => (
            <View key={corner} className={cn('absolute h-14 w-14 border-champagne', corner)} />
          ))}
          {!found && (
            <AnimatedView style={line} className="absolute inset-x-3 top-0 h-16">
              <LinearGradient colors={BEAM} style={FILL} />
            </AnimatedView>
          )}
        </AnimatedView>
      </View>
      <View className="flex-1 bg-black/60" />
    </View>
  )
}
