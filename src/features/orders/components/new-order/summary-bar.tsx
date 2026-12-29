import { ArrowRight } from 'lucide-react-native'
import { View } from 'react-native'
import { FadeInDown, FadeOutDown, ReduceMotion, ZoomIn } from 'react-native-reanimated'

import { AnimatedView } from '@/components/motion/animated'
import { PressableScale } from '@/components/motion/pressable-scale'
import { Icon, Text } from '@/components/ui'

/** The order so far, always within reach of the thumb. */
export function SummaryBar({
  count,
  total,
  onPress,
}: {
  count: number
  total: string
  onPress: () => void
}) {
  return (
    <AnimatedView
      entering={FadeInDown.duration(240).reduceMotion(ReduceMotion.System)}
      exiting={FadeOutDown.duration(160).reduceMotion(ReduceMotion.System)}
      className="pb-8 pt-2"
    >
      <PressableScale
        onPress={onPress}
        accessibilityLabel={`Review the order, ${count} ${count === 1 ? 'dish' : 'dishes'}, ${total}`}
        className="h-16 flex-row items-center gap-3 rounded-full bg-ink pl-3 pr-5 shadow-lg"
      >
        <AnimatedView
          key={count}
          entering={ZoomIn.duration(180).reduceMotion(ReduceMotion.System)}
          className="h-10 min-w-10 items-center justify-center rounded-full bg-champagne px-2"
        >
          <Text className="font-bold text-champagne-foreground">{count}</Text>
        </AnimatedView>
        <Text className="flex-1 font-semibold text-lg text-white">Review</Text>
        <Text className="font-semibold text-lg text-champagne">{total}</Text>
        <View>
          <Icon as={ArrowRight} size={20} className="text-champagne" />
        </View>
      </PressableScale>
    </AnimatedView>
  )
}
