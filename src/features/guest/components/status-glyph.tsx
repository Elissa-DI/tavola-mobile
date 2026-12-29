import { useEffect } from 'react'
import { View } from 'react-native'
import {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated'

import { AnimatedView } from '@/components/motion/animated'
import { Icon } from '@/components/ui'

import type { TrackedStatus } from '../interfaces'
import { TRACK_META } from '../lib/tracking'

/** Counts 0 to 1 again and again. Stands still for people who asked for less motion. */
function useBeat(duration: number, delay = 0) {
  const still = useReducedMotion()
  const beat = useSharedValue(0)
  useEffect(() => {
    if (still) return
    const run = withTiming(1, { duration, easing: Easing.linear })
    beat.set(withDelay(delay, withRepeat(withSequence(run, withTiming(0, { duration: 0 })), -1)))
    return () => cancelAnimation(beat)
  }, [beat, delay, duration, still])
  return beat
}

/** Steam: rises, sways and fades while the kitchen is busy. */
function Wisp({ delay, className }: { delay: number; className: string }) {
  const beat = useBeat(2200, delay)
  const style = useAnimatedStyle(() => ({
    opacity: Math.sin(beat.value * Math.PI) * 0.8,
    transform: [
      { translateY: -26 * beat.value },
      { translateX: Math.sin(beat.value * Math.PI * 2) * 4 },
    ],
  }))
  return <AnimatedView style={style} className={`h-5 w-1 rounded-full bg-champagne ${className}`} />
}

function Steam() {
  return (
    <View aria-hidden className="h-4 flex-row items-end gap-3">
      <Wisp delay={0} className="h-4" />
      <Wisp delay={600} className="" />
      <Wisp delay={1200} className="h-4" />
    </View>
  )
}

/** How each state moves: waiting breathes, ready rings, on the way walks. */
function useStateMotion(status: TrackedStatus) {
  const beat = useBeat(status === 'ready' ? 1800 : status === 'on_the_way' ? 1400 : 2600)
  return useAnimatedStyle(() => {
    const wave = Math.sin(beat.value * Math.PI * 2)
    if (status === 'received') return { transform: [{ scale: 1 + wave * 0.05 }] }
    if (status === 'preparing') return { transform: [{ rotate: `${wave * 3}deg` }] }
    if (status === 'ready') {
      const ring = beat.value < 0.4 ? Math.sin(beat.value * Math.PI * 15) * (0.4 - beat.value) : 0
      return { transform: [{ rotate: `${ring * 45}deg` }] }
    }
    if (status === 'on_the_way')
      return { transform: [{ translateX: wave * 10 }, { translateY: -Math.abs(wave) * 5 }] }
    return { transform: [] }
  })
}

/** The middle of the plate: what is happening right now. */
export function StatusGlyph({ status }: { status: TrackedStatus }) {
  const motion = useStateMotion(status)
  return (
    <AnimatedView key={status} entering={ZoomIn.springify().damping(13)} className="items-center">
      {status === 'preparing' && <Steam />}
      <AnimatedView style={motion}>
        <Icon
          as={TRACK_META[status].icon}
          size={72}
          strokeWidth={1.3}
          className={status === 'cancelled' ? 'text-white/50' : 'text-champagne'}
        />
      </AnimatedView>
    </AnimatedView>
  )
}
