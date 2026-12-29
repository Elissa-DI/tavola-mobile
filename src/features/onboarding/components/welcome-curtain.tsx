import { useAnimatedStyle, type SharedValue } from 'react-native-reanimated'

import { AnimatedView } from '@/components/motion/animated'

interface Props {
  reveal: SharedValue<number>
  width: number
  height: number
  /** The exact colour of the native splash, which has no Tailwind name. */
  color: string
  /** Off for reduced motion: the caller fades the whole overlay instead. */
  opens: boolean
}

/**
 * The emerald cloth that opens like a plate. A hole in a view is a very thick
 * border that gets thinner, which needs no mask.
 */
export function WelcomeCurtain({ reveal, width, height, color, opens }: Props) {
  const radius = Math.hypot(width, height) / 2 + 8
  const frame = {
    width: radius * 2,
    height: radius * 2,
    left: width / 2 - radius,
    top: height / 2 - radius,
    borderRadius: radius,
    borderColor: color,
  }

  const solid = useAnimatedStyle(() => ({ opacity: opens && reveal.value > 0 ? 0 : 1 }))
  const cloth = useAnimatedStyle(() => ({ borderWidth: radius * (1 - reveal.value) }))
  const rim = useAnimatedStyle(() => {
    const r = radius * reveal.value
    return {
      width: r * 2,
      height: r * 2,
      borderRadius: r,
      left: width / 2 - r,
      top: height / 2 - r,
      opacity: opens && reveal.value > 0.02 ? 1 - reveal.value : 0,
    }
  })

  return (
    <>
      {opens && <AnimatedView className="absolute" style={[frame, cloth]} />}
      <AnimatedView className="absolute inset-0" style={[{ backgroundColor: color }, solid]} />
      <AnimatedView className="absolute border-[3px] border-champagne" style={rim} />
    </>
  )
}
