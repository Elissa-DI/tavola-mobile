import { View } from 'react-native'
import { useAnimatedStyle, type SharedValue } from 'react-native-reanimated'
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg'

import { AnimatedView } from '@/components/motion/animated'

import { ART } from '../constants/art'

/**
 * The round table behind the drawings. It stays while the pages move, and turns
 * a little with the finger.
 */
export function ArtStage({
  progress,
  width,
  bottom,
}: {
  /** The page as a number with decimals, from the scroll position. */
  progress: SharedValue<number>
  width: number
  /** Where the lower edge of the table is on the screen. */
  bottom: number
}) {
  const size = Math.max(width * 1.36, bottom * 1.25)
  const turn = useAnimatedStyle(() => ({
    transform: [{ rotate: `${progress.value * -38}deg` }],
  }))
  return (
    <View
      pointerEvents="none"
      className="absolute"
      style={{ width: size, height: size, left: (width - size) / 2, top: bottom - size }}
    >
      <AnimatedView style={turn}>
        <Svg width={size} height={size} viewBox="0 0 400 400">
          <Defs>
            <RadialGradient id="table" cx="50%" cy="60%" r="55%">
              <Stop offset="0" stopColor={ART.emeraldLight} />
              <Stop offset="0.7" stopColor={ART.emerald} />
              <Stop offset="1" stopColor={ART.emeraldDeep} />
            </RadialGradient>
          </Defs>
          <Circle cx={200} cy={200} r={200} fill="url(#table)" />
          <Circle
            cx={200}
            cy={200}
            r={190}
            fill="none"
            stroke={ART.champagne}
            strokeWidth={1}
            opacity={0.5}
          />
          <Circle
            cx={200}
            cy={200}
            r={183}
            fill="none"
            stroke={ART.champagne}
            strokeWidth={2.5}
            strokeDasharray={[1, 9]}
            strokeLinecap="round"
            opacity={0.55}
          />
        </Svg>
      </AnimatedView>
    </View>
  )
}
