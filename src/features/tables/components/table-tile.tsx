import { DoorOpen, UsersRound } from 'lucide-react-native'
import { View } from 'react-native'

import { PressableScale } from '@/components/motion/pressable-scale'
import { Icon, Text } from '@/components/ui'
import { Elapsed } from '@/features/calls'
import { cn } from '@/lib/cn'
import { tableTitle } from '@/lib/format'

import type { Table, TableOrder } from '../interfaces'
import { STATE_LOOK } from '../lib/table-state'

/** An hour at a table without closing is worth a look. */
const LONG_AFTER = 60

export function TableTile({
  table,
  orders,
  onPress,
}: {
  table: Table
  orders: TableOrder[]
  onPress: () => void
}) {
  const look = STATE_LOOK[table.state]
  const oldest = orders.map((o) => o.placed_at).sort()[0]
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={`${tableTitle(table.label)}, ${look.label}, ${table.seats} seats`}
      className={cn('min-h-36 justify-between gap-3 rounded-3xl border-2 p-4', look.tile)}
    >
      <View className="flex-row items-start justify-between gap-2">
        <Text
          numberOfLines={2}
          className={cn('flex-1 font-display-bold text-2xl leading-8', look.text)}
        >
          {table.label}
        </Text>
        <Icon as={look.icon} size={22} className={look.tint} />
      </View>
      <View className="gap-2">
        {oldest && table.state !== 'available' && (
          <Elapsed since={oldest} limit={LONG_AFTER} onInk={table.state === 'ordering'} />
        )}
        <View className="flex-row flex-wrap items-center justify-between gap-x-2">
          <Text className={cn('font-semibold text-sm', look.tint)}>{look.label}</Text>
          <View className="flex-row items-center gap-1">
            <Icon
              as={table.kind === 'room' ? DoorOpen : UsersRound}
              size={14}
              className={look.text}
            />
            <Text className={cn('font-medium text-sm', look.text)}>{table.seats}</Text>
          </View>
        </View>
      </View>
    </PressableScale>
  )
}
