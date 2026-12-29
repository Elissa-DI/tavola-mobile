import { Check, ListChecks, Plus } from 'lucide-react-native'
import { useEffect } from 'react'
import { View } from 'react-native'
import {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated'

import { AnimatedView } from '@/components/motion/animated'
import { Enter } from '@/components/motion/enter'
import { Button, Icon, Text } from '@/components/ui'
import { orderCode } from '@/lib/format'

import type { Order } from '../../interfaces'
import { joinNames, placeOf } from '../../lib/place'
import { awaitsPayment } from '../../lib/status'

/** The mark lands, and a ring runs out from it: done, walk on. */
function Seal() {
  const still = useReducedMotion()
  const land = useSharedValue(still ? 1 : 0)
  const ring = useSharedValue(still ? 1 : 0)
  useEffect(() => {
    if (still) return
    land.set(withSpring(1, { damping: 11, stiffness: 170 }))
    ring.set(withDelay(160, withTiming(1, { duration: 700 })))
  }, [land, ring, still])
  const mark = useAnimatedStyle(() => ({ transform: [{ scale: land.value }] }))
  const wave = useAnimatedStyle(() => ({
    opacity: 0.45 * (1 - ring.value),
    transform: [{ scale: 1 + ring.value * 1.1 }],
  }))
  return (
    <View className="h-28 w-28">
      <AnimatedView style={wave} className="absolute inset-0 rounded-full bg-champagne" />
      <AnimatedView
        style={mark}
        className="h-28 w-28 items-center justify-center rounded-full bg-champagne"
      >
        <Icon as={Check} size={56} strokeWidth={2.5} className="text-champagne-foreground" />
      </AnimatedView>
    </View>
  )
}

export function SentStep({
  order,
  onFollow,
  onAgain,
}: {
  order: Order
  onFollow: () => void
  onAgain: () => void
}) {
  const tickets = order.tickets ?? []
  const stations = joinNames(tickets.map((t) => t.station_name))
  const unrouted = tickets.some((t) => !t.station_id)
  const unpaid = awaitsPayment(order)
  return (
    <View className="mb-8 mt-2 flex-1 justify-between rounded-4xl bg-ink p-6">
      <View className="flex-1 items-center justify-center gap-6">
        <Seal />
        <Enter index={3} className="items-center gap-2">
          <Text variant="hero" className="text-center text-white">
            {unpaid ? 'Order saved' : 'Order sent'}
          </Text>
          <Text className="text-center font-semibold text-champagne">
            {placeOf(order)}, {orderCode(order.id)}
          </Text>
          <Text className="max-w-xs text-center text-white/75">
            {unpaid ? (
              'It has to be paid first. The kitchen and bar get it as soon as it is.'
            ) : (
              <>
                {stations !== '' && `${stations} got it. `}
                {unrouted && 'A manager was asked where to prepare part of it. '}
                You are told when it is ready.
              </>
            )}
          </Text>
        </Enter>
      </View>
      <View className="gap-3">
        <Button label="Follow the order" icon={ListChecks} variant="champagne" onPress={onFollow} />
        <Button label="New order" icon={Plus} variant="outline" onPress={onAgain} />
      </View>
    </View>
  )
}
