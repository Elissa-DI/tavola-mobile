import { BellOff, UsersRound } from 'lucide-react-native'
import { useState } from 'react'
import { FlatList, RefreshControl, View } from 'react-native'

import { EmptyState, ErrorState } from '@/components/common'
import { AppHeader, Screen } from '@/components/layout'
import { Segmented, SkeletonList } from '@/components/ui'
import { queryKeys } from '@/lib/query-keys'
import { useCan, useSession } from '@/store/session.store'

import { CallCard } from '../components/call-card'
import { useCallActions, useMyCalls, useOpenCalls } from '../hooks/use-calls'
import { useRefresh } from '../hooks/use-refresh'
import type { WaiterCall } from '../interfaces'

const KEYS = [queryKeys.orders.calls]
type Tab = 'mine' | 'all'

export function CallsScreen() {
  const [chosen, setChosen] = useState<Tab>()
  const mine = useMyCalls()
  const open = useOpenCalls()
  const { acknowledge, resolve, pendingId } = useCallActions()
  const { refreshing, onRefresh } = useRefresh(KEYS)
  const canAnswer = useCan('orders.update')
  const canSeeAll = useCan('orders.view')
  const me = useSession((s) => s.user?.id)

  const view: Tab = !canSeeAll ? 'mine' : (chosen ?? (canAnswer ? 'mine' : 'all'))
  const query = view === 'mine' ? mine : open
  const calls = query.data ?? []

  const ownerOf = (call: WaiterCall) => {
    if (view === 'mine') return undefined
    if (!call.waiter_id) return 'Nobody has this yet'
    return call.waiter_id === me ? 'Yours' : `With ${call.waiter_name || 'a colleague'}`
  }

  return (
    <Screen
      scroll={false}
      className="pt-2"
      header={<AppHeader back title="Table calls" subtitle="Guests asking for a waiter" />}
    >
      {canAnswer && canSeeAll && (
        <Segmented
          value={view}
          onChange={setChosen}
          options={[
            { value: 'mine', label: 'Mine', count: mine.data?.length },
            { value: 'all', label: 'All open', count: open.data?.length },
          ]}
        />
      )}
      <View className="-mx-5 flex-1">
        <FlatList
          data={calls}
          keyExtractor={(call) => call.id}
          className="flex-1"
          contentContainerClassName="grow px-5 pb-10 pt-4"
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          renderItem={({ item }) => (
            <CallCard
              call={item}
              owner={ownerOf(item)}
              busy={pendingId === item.id}
              onAcknowledge={canAnswer ? () => acknowledge(item) : undefined}
              onResolve={canAnswer ? () => resolve(item) : undefined}
            />
          )}
          ListEmptyComponent={
            query.isLoading ? (
              <SkeletonList rows={3} className="h-40 rounded-4xl" />
            ) : query.isError ? (
              <ErrorState error={query.error} onRetry={() => void query.refetch()} />
            ) : view === 'mine' && (open.data?.length ?? 0) > 0 ? (
              <EmptyState
                icon={UsersRound}
                title="None of these are yours"
                message="Other tables are calling. Lend a hand if you are near."
                action={{ label: 'See all open calls', onPress: () => setChosen('all') }}
              />
            ) : (
              <EmptyState
                icon={BellOff}
                title="No table is calling"
                message="When a guest asks for a waiter, it shows here."
              />
            )
          }
        />
      </View>
    </Screen>
  )
}
