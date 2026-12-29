import { View } from 'react-native'

import { Badge, Text } from '@/components/ui'
import { cn } from '@/lib/cn'

import type { ShiftOccurrence } from '../interfaces'
import { duration, minutesBetween, STRIPE, venueTime } from '../lib/time'

export function ShiftLine({ shift, timezone }: { shift: ShiftOccurrence; timezone: string }) {
  const covering = !!shift.original_user_id && shift.original_user_id !== shift.user_id
  return (
    <View className="flex-row items-center gap-4 rounded-3xl border border-border bg-card p-4">
      <View className={cn('w-1.5 self-stretch rounded-full', STRIPE[shift.color])} />
      <View className="flex-1 gap-0.5">
        <Text className="font-display text-lg leading-7">
          {venueTime(shift.start_at, timezone)} to {venueTime(shift.end_at, timezone)}
        </Text>
        <Text variant="label" tone="muted" className="font-sans">
          {shift.shift_name}, {duration(minutesBetween(shift.start_at, shift.end_at))}
          {shift.break_minutes > 0 && ` with a ${shift.break_minutes} min break`}
        </Text>
      </View>
      {covering && <Badge label="Covering" tone="champagne" />}
    </View>
  )
}
