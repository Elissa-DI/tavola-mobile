import { useRouter } from 'expo-router'
import { ChefHat, ClipboardCheck, PackageCheck, SearchX } from 'lucide-react-native'
import { useMemo, useState } from 'react'
import { FlatList, RefreshControl, View } from 'react-native'

import { EmptyState, ErrorState, SearchInput } from '@/components/common'
import { AppHeader, Screen } from '@/components/layout'
import { Enter } from '@/components/motion/enter'
import { Segmented, SkeletonList } from '@/components/ui'
import { useRefresh } from '@/features/calls'
import { NotificationBell } from '@/features/notifications'
import { orderCode } from '@/lib/format'
import { queryKeys } from '@/lib/query-keys'

import { OrderCard } from '../components/list/order-card'
import { useLiveTickets, useOrders } from '../hooks/use-orders'
import type { Order, Ticket } from '../interfaces'
import { isToday, placeOf } from '../lib/place'
import { endedAt, phaseOf, type Phase } from '../lib/status'

const KEYS = [queryKeys.orders.all]

const EMPTY = {
  active: {
    icon: ChefHat,
    title: 'All quiet',
    message: 'Orders that are being prepared show here.',
  },
  ready: {
    icon: PackageCheck,
    title: 'Nothing is waiting',
    message: 'Orders show here when every station is done.',
  },
  done: {
    icon: ClipboardCheck,
    title: 'Nothing finished yet today',
    message: 'Served, paid and cancelled orders of today show here.',
  },
} as const

interface Entry {
  order: Order
  live: Ticket[]
  phase: Phase
}

/** Running orders oldest first, finished ones newest first. */
function sortEntries(list: Entry[], phase: Phase): Entry[] {
  return phase === 'done'
    ? list.sort((a, b) => endedAt(b.order).localeCompare(endedAt(a.order)))
    : list.sort((a, b) => a.order.placed_at.localeCompare(b.order.placed_at))
}

export function OrdersScreen() {
  const router = useRouter()
  const query = useOrders()
  const tickets = useLiveTickets()
  const { refreshing, onRefresh } = useRefresh(KEYS)
  const [phase, setPhase] = useState<Phase>('active')
  const [search, setSearch] = useState('')

  const entries = useMemo(() => {
    const live = new Map<string, Ticket[]>()
    for (const t of tickets.data ?? []) live.set(t.order_id, [...(live.get(t.order_id) ?? []), t])
    return (query.data ?? [])
      .map((order): Entry => {
        const own = live.get(order.id) ?? []
        return { order, live: own, phase: phaseOf(order, own) }
      })
      .filter((e) => e.phase !== 'done' || isToday(endedAt(e.order)))
  }, [query.data, tickets.data])

  const words = search.trim().toLowerCase()
  const shown = sortEntries(
    entries.filter(
      ({ order, phase: own }) =>
        // A search looks everywhere: nobody remembers which list an order is on.
        (words !== '' || own === phase) &&
        `${placeOf(order)} ${order.table_label ?? ''} ${order.guest_name ?? ''} ${orderCode(order.id)}`
          .toLowerCase()
          .includes(words),
    ),
    phase,
  )
  const count = (own: Phase) => entries.filter((e) => e.phase === own).length
  const loading = query.isLoading || tickets.isLoading
  const error = query.data ? null : query.error

  return (
    <Screen scroll={false} header={<AppHeader title="Orders" right={<NotificationBell />} />}>
      <View className="gap-3 pb-1">
        <SearchInput value={search} onChange={setSearch} placeholder="Table, guest or code" />
        {words === '' && (
          <Segmented
            value={phase}
            onChange={setPhase}
            options={[
              { value: 'active', label: 'Active', count: count('active') },
              { value: 'ready', label: 'Ready', count: count('ready') },
              { value: 'done', label: 'Done today', count: count('done') },
            ]}
          />
        )}
      </View>
      <View className="-mx-5 flex-1">
        <FlatList
          data={loading || error ? [] : shown}
          keyExtractor={(e) => e.order.id}
          className="flex-1"
          contentContainerClassName="grow px-5 pb-10 pt-3"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          renderItem={({ item, index }) => (
            <Enter index={index}>
              <OrderCard
                {...item}
                onPress={() =>
                  router.push({ pathname: '/order/[id]', params: { id: item.order.id } })
                }
              />
            </Enter>
          )}
          ListEmptyComponent={
            loading ? (
              <SkeletonList rows={4} className="h-40 rounded-4xl" />
            ) : error ? (
              <ErrorState error={error} onRetry={() => void query.refetch()} />
            ) : words !== '' ? (
              <EmptyState
                icon={SearchX}
                title="No order found"
                message={`Nothing from today or still running matches "${search.trim()}".`}
                action={{ label: 'Clear search', onPress: () => setSearch('') }}
              />
            ) : (
              <EmptyState {...EMPTY[phase]} />
            )
          }
        />
      </View>
    </Screen>
  )
}
