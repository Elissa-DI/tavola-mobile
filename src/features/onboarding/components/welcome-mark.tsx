import { View } from 'react-native'
import Animated, {
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated'
import Svg, { Circle, Path } from 'react-native-svg'

import { MARK_PATH } from '@/components/brand/logo'
import { AnimatedView } from '@/components/motion/animated'
import { Text } from '@/components/ui'

import { ART } from '../constants/art'
import { phase } from '../lib/phase'

const AnimatedPath = Animated.createAnimatedComponent(Path)
const AnimatedCircle = Animated.createAnimatedComponent(Circle)

/** The splash image is 160 wide and its 24 grid takes 75% of it. */
const MARK = 160 * 0.75
const PLATE = 184
/** Longer than the longest line of the mark, so every line starts hidden. */
const LINE = 24
const RIM = 2 * Math.PI * 90
const line = {
  d: MARK_PATH,
  stroke: ART.champagne,
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  fill: 'none',
} as const

type Clocks = { clock: SharedValue<number>; reveal: SharedValue<number> }

export function WelcomeMark({ clock, reveal }: Clocks) {
  const ink = useAnimatedProps(() => ({
    strokeDashoffset: LINE * (1 - phase(clock.value, 60, 760)),
  }))
  const rim = useAnimatedProps(() => ({
    strokeDashoffset: RIM * (1 - phase(clock.value, 280, 620)),
  }))
  const inner = useAnimatedStyle(() => {
    const p = phase(clock.value, 520, 420)
    return { opacity: p * 0.4, transform: [{ scale: 0.8 + p * 0.2 }] }
  })
  const lift = useAnimatedStyle(() => ({
    transform: [
      { translateY: -44 * phase(clock.value, 520, 480) },
      { scale: 1 - 0.14 * phase(clock.value, 520, 480) },
    ],
  }))
  const leave = useAnimatedStyle(() => ({
    opacity: interpolate(reveal.value, [0, 0.35], [1, 0], 'clamp'),
    transform: [{ scale: 1 + reveal.value * 0.5 }],
  }))

  return (
    <AnimatedView style={leave} className="items-center justify-center">
      <AnimatedView style={lift} className="h-[184px] w-[184px] items-center justify-center">
        <AnimatedView
          style={inner}
          className="absolute h-[162px] w-[162px] rounded-full border border-champagne"
        />
        <View className="absolute inset-0 -rotate-90">
          <Svg width={PLATE} height={PLATE}>
            <AnimatedCircle
              cx={PLATE / 2}
              cy={PLATE / 2}
              r={90}
              stroke={ART.champagne}
              strokeWidth={2}
              fill="none"
              strokeDasharray={[RIM, RIM]}
              animatedProps={rim}
            />
          </Svg>
        </View>
        <Svg width={MARK} height={MARK} viewBox="0.5 0 24 24">
          <Path {...line} opacity={0.35} />
          <AnimatedPath {...line} strokeDasharray={[LINE, LINE]} animatedProps={ink} />
        </Svg>
      </AnimatedView>
      <View className="absolute top-[156px] flex-row overflow-hidden">
        {[...'Tavola'].map((letter, i) => (
          <Letter key={i} letter={letter} index={i} clock={clock} />
        ))}
      </View>
    </AnimatedView>
  )
}

function Letter({
  letter,
  index,
  clock,
}: {
  letter: string
  index: number
  clock: SharedValue<number>
}) {
  const rise = useAnimatedStyle(() => {
    const p = phase(clock.value, 600 + index * 50, 420)
    return { opacity: p, transform: [{ translateY: 56 * (1 - p) }] }
  })
  return (
    <AnimatedView style={rise}>
      <Text
        allowFontScaling={false}
        accessibilityElementsHidden
        className="font-display-bold text-[44px] leading-[56px] text-white"
      >
        {letter}
      </Text>
    </AnimatedView>
  )
}
