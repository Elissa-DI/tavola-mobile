import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useCallback, useEffect, useRef } from 'react'
import { Pressable, useWindowDimensions } from 'react-native'
import {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated'

import { AnimatedView } from '@/components/motion/animated'

import { ART } from '../constants/art'
import { WelcomeCurtain } from './welcome-curtain'
import { WelcomeMark } from './welcome-mark'

const STORY_MS = 1450
const REVEAL_MS = 420
const SKIP_MS = 260
/** Longer than anything above: the app must open even if the layout never comes. */
const SAFETY_MS = 3500

/**
 * Covers the app on every start. The first frame equals the native splash, so
 * the change from one to the other cannot be seen.
 */
export function WelcomeAnimation({ onDone }: { onDone: () => void }) {
  const still = useReducedMotion()
  const { width, height } = useWindowDimensions()
  const clock = useSharedValue(0)
  const reveal = useSharedValue(0)
  const started = useRef(false)
  const skipped = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  // A plain timer ends the overlay, not an animation callback: it always fires.
  const finishIn = useCallback(
    (ms: number) => {
      clearTimeout(timer.current)
      timer.current = setTimeout(onDone, ms)
    },
    [onDone],
  )

  useEffect(() => {
    if (!started.current) finishIn(SAFETY_MS)
    return () => clearTimeout(timer.current)
  }, [finishIn])

  const start = () => {
    if (started.current) return
    started.current = true
    SplashScreen.hide()
    const wait = still ? 600 : STORY_MS
    clock.set(
      withTiming(STORY_MS, {
        duration: still ? 0 : STORY_MS,
        easing: Easing.linear,
        reduceMotion: ReduceMotion.Never,
      }),
    )
    reveal.set(withDelay(wait, open(REVEAL_MS), ReduceMotion.Never))
    finishIn(wait + REVEAL_MS + 30)
  }

  const skip = () => {
    if (!started.current || skipped.current) return
    skipped.current = true
    reveal.set(open(SKIP_MS))
    finishIn(SKIP_MS + 30)
  }

  const fade = useAnimatedStyle(() => ({ opacity: still ? 1 - reveal.value : 1 }))

  return (
    <AnimatedView
      onLayout={start}
      style={fade}
      className="absolute inset-0 z-40 items-center justify-center overflow-hidden"
    >
      <StatusBar style="light" />
      <WelcomeCurtain
        reveal={reveal}
        width={width}
        height={height}
        color={ART.emerald}
        opens={!still}
      />
      <WelcomeMark clock={clock} reveal={reveal} />
      <Pressable
        onPress={skip}
        accessibilityRole="button"
        accessibilityLabel="Tavola. Tap to skip the welcome"
        className="absolute inset-0"
      />
    </AnimatedView>
  )
}

const open = (duration: number) =>
  withTiming(1, {
    duration,
    easing: Easing.inOut(Easing.cubic),
    reduceMotion: ReduceMotion.Never,
  })
