import { MoonStar, Sunrise } from 'lucide-react-native'
import { useEffect } from 'react'
import { View } from 'react-native'
import {
  FadeIn,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated'

import { AnimatedView } from '@/components/motion/animated'
import { PressableScale } from '@/components/motion/pressable-scale'
import { Icon, Switch, Text } from '@/components/ui'

/** A quiet heartbeat: the phone is listening for deliveries. */
function LiveDot() {
  const still = useReducedMotion()
  const beat = useSharedValue(0)
  useEffect(() => {
    if (!still) beat.set(withRepeat(withTiming(1, { duration: 1800 }), -1))
  }, [beat, still])
  const ring = useAnimatedStyle(() => ({
    opacity: 0.5 * (1 - beat.value),
    transform: [{ scale: 1 + beat.value * 1.6 }],
  }))
  return (
    <View className="h-3 w-3">
      <AnimatedView style={ring} className="absolute inset-0 rounded-full bg-success" />
      <View className="h-3 w-3 rounded-full bg-success" />
    </View>
  )
}

/**
 * On shift it is one calm line that leaves the room to the deliveries. Off
 * shift it fills the top of the screen, so nobody wonders why nothing comes in.
 */
export function ShiftCard({
  onShift,
  pending,
  onChange,
  nextShift,
}: {
  onShift: boolean
  pending: boolean
  onChange: (onShift: boolean) => void
  /** "Tomorrow at 17:00", when the venue plans shifts. */
  nextShift?: string
}) {
  if (onShift) {
    return (
      <AnimatedView
        key="on"
        entering={FadeIn.duration(250).reduceMotion(ReduceMotion.System)}
        className="min-h-16 flex-row items-center gap-4 rounded-3xl border border-success/30 bg-success/10 px-5 py-3"
      >
        <LiveDot />
        <View className="flex-1">
          <Text className="font-semibold">On shift</Text>
          <Text variant="caption" tone="muted">
            Deliveries and calls come to you
          </Text>
        </View>
        <Switch value label="On shift" disabled={pending} onChange={onChange} />
      </AnimatedView>
    )
  }

  return (
    <AnimatedView
      key="off"
      entering={FadeIn.duration(250).reduceMotion(ReduceMotion.System)}
      className="gap-5 overflow-hidden rounded-4xl bg-champagne p-6"
    >
      <View className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-champagne-foreground/5" />
      <View className="absolute -right-2 top-0 h-24 w-24 rounded-full bg-champagne-foreground/5" />
      <Icon as={MoonStar} size={34} className="text-champagne-foreground" />
      <View className="gap-1">
        <Text variant="hero" className="text-champagne-foreground">
          You are off shift
        </Text>
        <Text className="text-champagne-foreground/80">
          Deliveries and calls go to your colleagues.
          {nextShift ? ` Your next shift is ${nextShift}.` : ''}
        </Text>
      </View>
      <PressableScale
        disabled={pending}
        accessibilityLabel="Go on shift"
        onPress={() => onChange(true)}
        className="h-16 flex-row items-center justify-center gap-3 rounded-3xl bg-ink"
      >
        <Icon as={Sunrise} size={22} className="text-champagne" />
        <Text className="font-bold text-lg text-white">Go on shift</Text>
      </PressableScale>
    </AnimatedView>
  )
}
