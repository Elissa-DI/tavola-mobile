import { CalendarHeart } from 'lucide-react-native'
import { View } from 'react-native'

import { Icon, Text } from '@/components/ui'

import type { PersonShifts } from '../interfaces'
import { dayName, duration, minutesBetween, startsIn, venueTime } from '../lib/time'

/** The shift that matters: the one running, or else the next one. */
export function ShiftHero({ data, now }: { data: PersonShifts; now: number }) {
  const { on_now: running, next, timezone, today } = data
  const shift = running ?? next

  if (!shift) {
    return (
      <View className="items-center gap-3 rounded-4xl bg-ink px-6 py-10">
        <Icon as={CalendarHeart} size={36} className="text-champagne" />
        <Text variant="title" className="text-center text-white">
          Nothing planned yet
        </Text>
        <Text className="text-center text-white/75">
          Your manager has not given you a shift for the coming weeks.
        </Text>
      </View>
    )
  }

  const moment = new Date(now).toISOString()
  const length = minutesBetween(shift.start_at, shift.end_at)
  const wait = minutesBetween(moment, shift.start_at)
  const done = running ? minutesBetween(shift.start_at, moment) : 0

  return (
    <View className="gap-5 overflow-hidden rounded-4xl bg-ink p-6">
      <View className="flex-row items-center justify-between">
        <Text variant="label" className="text-champagne">
          {running ? 'You are working now' : `Next, ${dayName(shift.date, today).toLowerCase()}`}
        </Text>
        {running && <View className="h-2.5 w-2.5 rounded-full bg-champagne" />}
      </View>
      <View>
        <Text
          adjustsFontSizeToFit
          numberOfLines={1}
          className="font-display-bold text-4xl leading-[46px] text-white"
        >
          {venueTime(shift.start_at, timezone)} to {venueTime(shift.end_at, timezone)}
        </Text>
        <Text className="text-white/75">{shift.shift_name}</Text>
      </View>
      {running ? (
        <View className="gap-2">
          <View className="h-2 overflow-hidden rounded-full bg-white/15">
            <View
              className="h-2 rounded-full bg-champagne"
              style={{ width: `${Math.min(100, (done / Math.max(1, length)) * 100)}%` }}
            />
          </View>
          <Text variant="label" className="text-white">
            {duration(minutesBetween(moment, shift.end_at))} to go
          </Text>
        </View>
      ) : (
        wait < 1440 && <Text className="font-medium text-champagne">{startsIn(wait)}</Text>
      )}
    </View>
  )
}
