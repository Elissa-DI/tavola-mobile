import { BellRing, Check } from 'lucide-react-native'
import { useEffect } from 'react'
import { ActivityIndicator, View } from 'react-native'
import {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated'
import Svg from 'react-native-svg'

import { AnimatedView } from '@/components/motion/animated'
import { PressableScale } from '@/components/motion/pressable-scale'
import { Icon, Text } from '@/components/ui'

import { PALETTE } from '../lib/palette'
import { PlateArt } from './plate-art'
import { ProgressRing } from './progress-ring'

const SIZE = 232

/** A ring that leaves the bell, like its sound. */
function Wave({ delay, on }: { delay: number; on: boolean }) {
  const still = useReducedMotion()
  const time = useSharedValue(0)
  useEffect(() => {
    if (!on || still) return
    const go = withTiming(1, { duration: 3200, easing: Easing.out(Easing.quad) })
    time.set(withDelay(delay, withRepeat(go, -1)))
    return () => {
      cancelAnimation(time)
      time.set(0)
    }
  }, [delay, on, still, time])
  const style = useAnimatedStyle(() => ({
    opacity: time.value === 0 ? 0 : 0.55 * (1 - time.value),
    transform: [{ scale: 0.9 + time.value * 0.45 }],
  }))
  return (
    <AnimatedView
      style={style}
      className="absolute inset-0 rounded-full border-2 border-primary/60"
    />
  )
}

/** The one big button of the waiter tab. After a call it counts down the pause. */
export function CallBell({
  calling,
  secondsLeft,
  remaining,
  onPress,
}: {
  calling: boolean
  secondsLeft: number
  /** Share of the pause that is left, 1 to 0. */
  remaining: number
  onPress: () => void
}) {
  const cooling = secondsLeft > 0
  return (
    <View className="items-center justify-center self-center" style={{ width: SIZE, height: SIZE }}>
      <Wave delay={0} on={!cooling} />
      <Wave delay={1600} on={!cooling} />
      <PressableScale
        scaleTo={0.93}
        disabled={calling || cooling}
        onPress={onPress}
        accessibilityLabel={
          cooling ? `Waiter called. Call again in ${secondsLeft} seconds` : 'Call a waiter'
        }
        accessibilityState={{ disabled: calling || cooling, busy: calling }}
        className="h-full w-full items-center justify-center overflow-hidden rounded-full bg-ink shadow-lg"
      >
        <View className="absolute inset-0 opacity-50">
          <PlateArt size={SIZE} />
        </View>
        {cooling && (
          <View className="absolute inset-0">
            <Svg width={SIZE} height={SIZE}>
              <ProgressRing
                center={SIZE / 2}
                radius={SIZE / 2 - 6}
                width={8}
                color={PALETTE.champagne}
                progress={remaining}
              />
            </Svg>
          </View>
        )}
        {calling ? (
          <ActivityIndicator size="large" className="text-champagne" />
        ) : (
          <AnimatedView
            key={cooling ? 'sent' : 'ready'}
            entering={ZoomIn.springify().damping(14)}
            className="items-center gap-2"
          >
            <Icon
              as={cooling ? Check : BellRing}
              size={56}
              strokeWidth={1.5}
              className="text-champagne"
            />
            <Text className="font-display text-xl text-white">
              {cooling ? `${secondsLeft} s` : 'Call a waiter'}
            </Text>
          </AnimatedView>
        )}
      </PressableScale>
    </View>
  )
}
