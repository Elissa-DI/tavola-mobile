import { BellRing } from 'lucide-react-native'
import { useEffect } from 'react'
import { View } from 'react-native'
import {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated'

import { AnimatedView } from '@/components/motion/animated'
import { Icon, Text } from '@/components/ui'

import { Dome, Tray } from './cloche'
import { Layer, type ArtProps } from './layer'

/** The dome lifts, and the phone of the waiter says so. */
export function TeamArt({ offset, active }: ArtProps) {
  const lifted = useSharedValue(0)
  const told = useSharedValue(0)
  useEffect(() => {
    lifted.set(
      active ? withDelay(260, withSpring(1, { damping: 11, stiffness: 90 })) : withTiming(0),
    )
    told.set(
      active ? withDelay(620, withSpring(1, { damping: 14, stiffness: 150 })) : withTiming(0),
    )
  }, [active, lifted, told])

  const dome = useAnimatedStyle(() => ({
    transform: [
      { translateX: lifted.value * 34 },
      { translateY: lifted.value * -52 },
      { rotate: `${lifted.value * 17}deg` },
    ],
  }))
  const news = useAnimatedStyle(() => ({
    opacity: interpolate(told.value, [0, 0.5], [0, 1], 'clamp'),
    transform: [{ translateY: (1 - told.value) * -36 }, { scale: 0.9 + told.value * 0.1 }],
  }))

  return (
    <>
      <Layer offset={offset} depth={30} className="absolute left-[34px] top-[206px]">
        <Tray size={252} />
      </Layer>
      <Layer offset={offset} depth={60} className="absolute left-[52px] top-[156px]">
        <AnimatedView style={dome}>
          <Dome size={216} />
        </AnimatedView>
      </Layer>
      <Layer offset={offset} depth={150} className="absolute inset-x-3 top-2">
        <AnimatedView style={news}>
          <View className="absolute inset-x-5 -bottom-2.5 h-12 rounded-3xl bg-white/40" />
          <View className="flex-row items-center gap-3 rounded-3xl bg-white p-3.5 shadow-xl">
            <View className="h-11 w-11 items-center justify-center rounded-2xl bg-ink">
              <Icon as={BellRing} size={21} className="text-white" />
            </View>
            <View className="flex-1">
              <Text allowFontScaling={false} className="font-semibold text-[15px] text-ink">
                Table 4 is ready
              </Text>
              <Text allowFontScaling={false} className="font-sans text-xs leading-4 text-ink/70">
                2 mains, waiting at the pass
              </Text>
            </View>
            <Text allowFontScaling={false} className="self-start text-xs text-ink/60">
              now
            </Text>
          </View>
        </AnimatedView>
      </Layer>
    </>
  )
}
