import { View } from 'react-native'
import { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated'

import { AnimatedView } from '@/components/motion/animated'

/** Stretches the dot of the page while the finger moves. */
export function PageDots({ count, progress }: { count: number; progress: SharedValue<number> }) {
  return (
    <View className="flex-row items-center gap-2" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <Dot key={i} index={i} progress={progress} />
      ))}
    </View>
  )
}

function Dot({ index, progress }: { index: number; progress: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const near = Math.max(0, 1 - Math.abs(progress.value - index))
    return { width: interpolate(near, [0, 1], [8, 32]), opacity: 0.25 + near * 0.75 }
  })
  return <AnimatedView style={style} className="h-2 rounded-full bg-primary" />
}
