import { useRouter } from 'expo-router'
import { BellOff, CalendarDays, HandPlatter } from 'lucide-react-native'
import { View } from 'react-native'

import { ListRow } from '@/components/common'
import { Screen } from '@/components/layout'
import { Skeleton, Text } from '@/components/ui'
import { CallCard, useCallActions, useMyCalls, useRefresh } from '@/features/calls'
import { NotificationBell } from '@/features/notifications'
import { dayName, useMyShifts, venueTime } from '@/features/shifts'
import { queryKeys } from '@/lib/query-keys'
import { useCan, useSession } from '@/store/session.store'

import { DeliveryCard } from '../components/home/delivery-card'
import { FloorFigures } from '../components/home/floor-figures'
import { Section } from '../components/home/section'
import { ShiftCard } from '../components/home/shift-card'
import { StationSection } from '../components/home/station-section'
import { useAvailability, useShiftSwitch } from '../hooks/use-availability'
import { useMyTickets } from '../hooks/use-orders'
import { useCanServe, useServe } from '../hooks/use-serve'
import { byOrder, readySince } from '../lib/place'

const KEYS = [
  queryKeys.orders.myTickets,
  queryKeys.orders.calls,
  queryKeys.orders.availability,
  queryKeys.orders.all,
  queryKeys.tables.all,
]

function greeting() {
  const hour = new Date().getHours()
  if (hour >= 5 && hour < 12) return 'Good morning'
  return hour >= 12 && hour < 18 ? 'Good afternoon' : 'Good evening'
}

export function HomeScreen() {
  const router = useRouter()
  const user = useSession((s) => s.user)
  const venue = useSession((s) => s.venue)
  // Only people who take orders are sent deliveries and calls.
  const carries = useCanServe()

  const canSeeStations = useCan('stations.view')
  const canUpdate = useCan('orders.update')
  // The kitchen and the bar. Managers work from the orders themselves.
  const prepares = !carries && canSeeStations && canUpdate

  const availability = useAvailability()
  const tickets = useMyTickets()
  const calls = useMyCalls()
  const shifts = useMyShifts().data
  const serve = useServe()
  const callActions = useCallActions()
  const { refreshing, onRefresh } = useRefresh(KEYS)

  // The one that has been standing the longest goes first.
  const deliveries = byOrder(tickets.data ?? []).sort((a, b) =>
    readySince(a).localeCompare(readySince(b)),
  )
  const myCalls = calls.data ?? []
  const shift = useShiftSwitch({ carrying: deliveries.length + myCalls.length })
  const off = availability.data === false
  const next = shifts?.enabled ? shifts.next : null
  const nextShift =
    next && shifts
      ? `${dayName(next.date, shifts.today).replace(/^To/, 'to')} at ${venueTime(next.start_at, shifts.timezone)}`
      : undefined

  const deliverySection = carries && (!off || deliveries.length > 0) && (
    <Section
      title="To deliver"
      count={deliveries.length}
      query={tickets}
      empty={{
        icon: HandPlatter,
        title: 'Nothing to carry',
        message: 'You are told the moment something is ready.',
      }}
    >
      {deliveries.map((group) => (
        <DeliveryCard key={group[0].order_id} tickets={group} onServe={() => serve.mutate(group)} />
      ))}
    </Section>
  )

  const callSection = carries && (!off || myCalls.length > 0) && (
    <Section
      title="Table calls"
      count={myCalls.length}
      query={calls}
      action={{ label: 'See all', onPress: () => router.push('/calls') }}
      empty={{
        icon: BellOff,
        title: 'No table is calling',
        message: 'All your guests are happy.',
      }}
    >
      {myCalls.map((call) => (
        <CallCard
          key={call.id}
          call={call}
          busy={callActions.pendingId === call.id}
          onAcknowledge={() => callActions.acknowledge(call)}
          onResolve={() => callActions.resolve(call)}
        />
      ))}
    </Section>
  )

  // What needs doing goes above what is empty.
  const callsFirst = deliveries.length === 0 && myCalls.length > 0

  return (
    <Screen
      refreshing={refreshing}
      onRefresh={onRefresh}
      header={
        <View className="flex-row items-center gap-3 px-5 pb-3 pt-3">
          <View className="flex-1">
            <Text variant="label" tone="muted" numberOfLines={1}>
              {venue?.name}
            </Text>
            <Text variant="title" numberOfLines={1}>
              {greeting()}
              {user?.first_name ? `, ${user.first_name}` : ''}
            </Text>
          </View>
          <NotificationBell />
        </View>
      }
    >
      {carries &&
        (availability.data === undefined ? (
          availability.isLoading && <Skeleton className="h-16 rounded-3xl" />
        ) : (
          <ShiftCard
            onShift={availability.data}
            pending={shift.pending}
            onChange={shift.change}
            nextShift={nextShift}
          />
        ))}

      {prepares && <StationSection />}
      {callsFirst ? callSection : deliverySection}
      {callsFirst ? deliverySection : callSection}

      <FloorFigures />

      <View className="mt-3 rounded-3xl border border-border bg-card">
        <ListRow
          icon={CalendarDays}
          title="My shifts"
          subtitle={nextShift ? `Next: ${nextShift}` : 'Now and the coming two weeks'}
          onPress={() => router.push('/shifts')}
        />
      </View>
    </Screen>
  )
}
