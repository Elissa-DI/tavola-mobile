import { CalendarOff } from 'lucide-react-native'
import { useMemo } from 'react'
import { View } from 'react-native'

import { EmptyState, ErrorState } from '@/components/common'
import { AppHeader, Screen } from '@/components/layout'
import { Enter } from '@/components/motion/enter'
import { Skeleton, SkeletonList, Text } from '@/components/ui'
import { useNow, useRefresh } from '@/features/calls'
import { queryKeys } from '@/lib/query-keys'

import { ShiftHero } from '../components/shift-hero'
import { ShiftLine } from '../components/shift-line'
import { useMyShifts } from '../hooks/use-my-shifts'
import { addDays, byDay, dayName } from '../lib/time'

const KEYS = [queryKeys.shifts.mine]

export function MyShiftsScreen() {
  const query = useMyShifts()
  const { refreshing, onRefresh } = useRefresh(KEYS)
  const now = useNow(30_000)
  const data = query.data
  const days = useMemo(
    () => (data ? byDay(data.upcoming ?? [], addDays(data.today, 14)) : []),
    [data],
  )

  return (
    <Screen
      refreshing={refreshing}
      onRefresh={onRefresh}
      header={<AppHeader back title="My shifts" subtitle="Now and the coming two weeks" />}
    >
      {!data ? (
        query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <>
            <Skeleton className="mb-8 h-56 rounded-4xl" />
            <SkeletonList rows={4} className="h-20" />
          </>
        )
      ) : !data.enabled ? (
        <EmptyState
          icon={CalendarOff}
          title="No planned shifts here"
          message="Your venue does not plan shifts in Tavola. Use the on shift switch on Home when you start and stop."
          className="pt-24"
        />
      ) : (
        <>
          <Enter>
            <ShiftHero data={data} now={now} />
          </Enter>
          {days.map((day, i) => (
            <Enter key={day.date} index={i + 1} className="mt-7 gap-3">
              <Text variant="heading">{dayName(day.date, data.today)}</Text>
              <View className="gap-2">
                {day.shifts.map((shift) => (
                  <ShiftLine key={shift.assignment_id} shift={shift} timezone={data.timezone} />
                ))}
              </View>
            </Enter>
          ))}
          {days.length === 0 && data.next && (
            <Text tone="muted" className="mt-8 text-center">
              No shifts in the coming two weeks.
            </Text>
          )}
        </>
      )}
    </Screen>
  )
}
