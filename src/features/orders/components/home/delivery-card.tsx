import { useRouter } from 'expo-router'
import { Check, ChevronRight } from 'lucide-react-native'
import { View } from 'react-native'
import { FadeInDown, LinearTransition, ReduceMotion, ZoomOut } from 'react-native-reanimated'

import { AnimatedView } from '@/components/motion/animated'
import { PressableScale } from '@/components/motion/pressable-scale'
import { Icon, Text } from '@/components/ui'
import { Elapsed } from '@/features/calls'

import type { Ticket } from '../../interfaces'
import { joinNames, placeOfTicket, readySince } from '../../lib/place'
import { ItemLine } from '../item-line'

/** Hot food should not stand longer than this. */
const LATE_AFTER = 5

/**
 * One walk from the pass to a table, drawn as the docket that hangs there.
 * Everything of the same order that is ready is on the same docket.
 */
export function DeliveryCard({ tickets, onServe }: { tickets: Ticket[]; onServe: () => void }) {
  const router = useRouter()
  const first = tickets[0]
  const place = placeOfTicket(first)
  const from = joinNames(tickets.map((t) => t.station_name))

  return (
    <AnimatedView
      entering={FadeInDown.duration(320).reduceMotion(ReduceMotion.System)}
      exiting={ZoomOut.duration(200).reduceMotion(ReduceMotion.System)}
      layout={LinearTransition.duration(240).reduceMotion(ReduceMotion.System)}
      className="mb-4 overflow-hidden rounded-4xl bg-ink"
    >
      <PressableScale
        scaleTo={0.985}
        accessibilityLabel={`${place}, collect from ${from || 'the pass'}. Open the order`}
        onPress={() => router.push({ pathname: '/order/[id]', params: { id: first.order_id } })}
        className="gap-3 p-5 pb-4"
      >
        <View className="flex-row items-center justify-between">
          <Elapsed since={readySince(tickets)} limit={LATE_AFTER} onInk />
          <Icon as={ChevronRight} size={20} className="text-white/60" />
        </View>
        <Text numberOfLines={2} className="font-display-bold text-4xl leading-[46px] text-white">
          {place}
        </Text>
        <Text className="font-semibold text-champagne">
          {from ? `Collect from ${from}` : 'Ask at the pass where to collect'}
        </Text>
      </PressableScale>

      <View className="flex-row items-center">
        <View className="-ml-3 h-6 w-6 rounded-full bg-background" />
        <View className="mx-2 h-0 flex-1 border-t-2 border-dashed border-white/20" />
        <View className="-mr-3 h-6 w-6 rounded-full bg-background" />
      </View>

      <View className="gap-3 p-5 pt-4">
        {tickets
          .flatMap((t) => t.items ?? [])
          .map((item) => (
            <ItemLine key={item.id} item={item} onInk />
          ))}

        <PressableScale
          onPress={onServe}
          accessibilityLabel={`Served, ${place}`}
          className="mt-2 h-16 flex-row items-center justify-center gap-3 rounded-3xl bg-champagne"
        >
          <Icon as={Check} size={26} strokeWidth={2.5} className="text-champagne-foreground" />
          <Text className="font-bold text-xl text-champagne-foreground">Served</Text>
        </PressableScale>
      </View>
    </AnimatedView>
  )
}
