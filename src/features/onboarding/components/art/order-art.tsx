import type { LucideIcon } from 'lucide-react-native'
import { ChefHat, ConciergeBell, ReceiptText } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { View } from 'react-native'
import Animated, {
  FadeInDown,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import Svg, { Path } from 'react-native-svg'

import { AnimatedView } from '@/components/motion/animated'
import { Icon, Text } from '@/components/ui'
import { cn } from '@/lib/cn'

import { ART, ART_SIZE } from '../../constants/art'
import { Layer, type ArtProps } from './layer'
import { Plate } from './plate'

const AnimatedPath = Animated.createAnimatedComponent(Path)

/** Two thirds of a circle around (160, 146), with a stop at each end and the top. */
const ARC = 'M54.3 207A122 122 0 1 1 265.7 207'
const ARC_LENGTH = (2 / 3) * 2 * Math.PI * 122
const STEPS: { icon: LucideIcon; label: string; at: string }[] = [
  { icon: ReceiptText, label: 'Order received', at: 'left-[30px] top-[183px]' },
  { icon: ChefHat, label: 'In the kitchen', at: 'left-[136px] top-0' },
  { icon: ConciergeBell, label: 'On its way to you', at: 'left-[242px] top-[183px]' },
]

/** A plate with the way of the order around it. */
export function OrderArt({ offset, active }: ArtProps) {
  const still = useReducedMotion()
  const [step, setStep] = useState(1)
  const filled = useSharedValue(0.5)

  useEffect(() => {
    if (!active || still) return
    const timer = setInterval(() => setStep((now) => (now + 1) % STEPS.length), 1700)
    return () => clearInterval(timer)
  }, [active, still])
  useEffect(() => {
    filled.set(withTiming(step / (STEPS.length - 1), { duration: 700 }))
  }, [filled, step])
  const progress = useAnimatedProps(() => ({
    strokeDashoffset: ARC_LENGTH * (1 - filled.value),
  }))

  return (
    <>
      <Layer offset={offset} depth={20} turn={50} className="absolute left-[66px] top-[52px]">
        <Plate size={188} />
      </Layer>
      <Layer offset={offset} depth={80} className="absolute inset-0">
        <Svg width={ART_SIZE} height={ART_SIZE}>
          <Path d={ARC} stroke={ART.champagne} strokeWidth={3} opacity={0.25} fill="none" />
          <AnimatedPath
            d={ARC}
            stroke={ART.champagne}
            strokeWidth={5}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={[ARC_LENGTH, ARC_LENGTH]}
            animatedProps={progress}
          />
        </Svg>
        {STEPS.map((item, i) => (
          <View
            key={item.label}
            className={cn(
              'absolute h-12 w-12 items-center justify-center rounded-full border-2 border-champagne',
              item.at,
              i <= step ? 'bg-champagne' : 'bg-ink',
            )}
          >
            <Icon
              as={item.icon}
              size={22}
              className={i <= step ? 'text-champagne-foreground' : 'text-champagne'}
            />
          </View>
        ))}
      </Layer>
      <Layer offset={offset} depth={150} className="absolute inset-x-0 top-[256px] items-center">
        <AnimatedView
          key={step}
          entering={FadeInDown.duration(260)}
          className="h-11 flex-row items-center gap-2 rounded-full bg-white px-5 shadow-xl"
        >
          <View className="h-2 w-2 rounded-full bg-success" />
          <Text allowFontScaling={false} className="font-semibold text-sm text-ink">
            {STEPS[step].label}
          </Text>
        </AnimatedView>
      </Layer>
    </>
  )
}
