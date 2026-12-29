import { useEffect } from 'react'
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { Circle } from 'react-native-svg'

const AnimatedCircle = Animated.createAnimatedComponent(Circle)

/** One part of the order, as a line around the plate that fills up. */
export function ProgressRing({
  center,
  radius,
  width,
  color,
  progress,
}: {
  center: number
  radius: number
  width: number
  color: string
  /** 0 to 1 */
  progress: number
}) {
  const length = 2 * Math.PI * radius
  const filled = useSharedValue(0)
  useEffect(() => {
    filled.set(
      withTiming(progress, {
        duration: 1100,
        easing: Easing.out(Easing.cubic),
        reduceMotion: ReduceMotion.System,
      }),
    )
  }, [filled, progress])
  const animated = useAnimatedProps(() => ({ strokeDashoffset: length * (1 - filled.value) }))

  return (
    <>
      <Circle
        cx={center}
        cy={center}
        r={radius}
        stroke={color}
        strokeOpacity={0.16}
        strokeWidth={width}
        fill="none"
      />
      {progress > 0 && (
        <AnimatedCircle
          cx={center}
          cy={center}
          r={radius}
          stroke={color}
          strokeWidth={width}
          strokeLinecap="round"
          strokeDasharray={[length, length]}
          fill="none"
          transform={`rotate(-90 ${center} ${center})`}
          animatedProps={animated}
        />
      )}
    </>
  )
}
