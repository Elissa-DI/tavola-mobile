import { Armchair, SearchX } from 'lucide-react-native'
import { useMemo, useState } from 'react'
import { FlatList, RefreshControl, View } from 'react-native'

import { EmptyState, ErrorState } from '@/components/common'
import { AppHeader, Screen } from '@/components/layout'
import { Enter } from '@/components/motion/enter'
import { Skeleton, Text } from '@/components/ui'
import { useRefresh } from '@/features/calls'
import { NotificationBell } from '@/features/notifications'
import { queryKeys } from '@/lib/query-keys'

import { StateFilter } from '../components/state-filter'
import { TableSheet } from '../components/table-sheet'
import { TableTile } from '../components/table-tile'
import { useTableOrders, useTables } from '../hooks/use-tables'
import type { TableState } from '../interfaces'
import { byZone } from '../lib/table-state'

const KEYS = [queryKeys.tables.all, [...queryKeys.orders.all, 'on-tables']]

export function TablesScreen() {
  const query = useTables()
  const orders = useTableOrders().data ?? []
  const { refreshing, onRefresh } = useRefresh(KEYS)
  const [filter, setFilter] = useState<TableState | null>(null)
  const [tableId, setTableId] = useState<string | null>(null)
  const [open, setOpen] = useState(false)

  const tables = useMemo(() => (query.data ?? []).filter((t) => t.active), [query.data])
  const zones = useMemo(
    () => byZone(tables.filter((t) => !filter || t.state === filter)),
    [tables, filter],
  )
  const free = tables.filter((t) => t.state === 'available').length
  const ordersOf = (id: string) => orders.filter((o) => o.table_id === id)

  return (
    <Screen
      scroll={false}
      header={
        <AppHeader
          title="Tables"
          subtitle={query.data ? `${free} of ${tables.length} available` : undefined}
          right={<NotificationBell />}
        />
      }
    >
      {tables.length > 0 && <StateFilter tables={tables} value={filter} onChange={setFilter} />}
      <View className="-mx-5 flex-1">
        <FlatList
          data={zones}
          keyExtractor={(zone) => zone.name}
          className="flex-1"
          contentContainerClassName="grow gap-7 px-5 pb-10 pt-5"
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          renderItem={({ item: zone }) => (
            <View className="gap-3">
              <Text variant="heading">{zone.name}</Text>
              <View className="-m-1.5 flex-row flex-wrap">
                {zone.tables.map((table, i) => (
                  <Enter key={table.id} index={i} className="w-1/2 p-1.5 sm:w-1/3">
                    <TableTile
                      table={table}
                      orders={ordersOf(table.id)}
                      onPress={() => {
                        setTableId(table.id)
                        setOpen(true)
                      }}
                    />
                  </Enter>
                ))}
              </View>
            </View>
          )}
          ListEmptyComponent={
            query.isLoading ? (
              <View className="-m-1.5 flex-row flex-wrap">
                {Array.from({ length: 6 }, (_, i) => (
                  <View key={i} className="w-1/2 p-1.5 sm:w-1/3">
                    <Skeleton className="h-36 rounded-3xl" />
                  </View>
                ))}
              </View>
            ) : query.isError ? (
              <ErrorState error={query.error} onRetry={() => void query.refetch()} />
            ) : filter ? (
              <EmptyState
                icon={SearchX}
                title="None right now"
                message="No table is in this state."
                action={{ label: 'Show all tables', onPress: () => setFilter(null) }}
              />
            ) : (
              <EmptyState
                icon={Armchair}
                title="No tables yet"
                message="A manager can add tables on the web."
              />
            )
          }
        />
      </View>
      <TableSheet
        table={tables.find((t) => t.id === tableId) ?? null}
        orders={tableId ? ordersOf(tableId) : []}
        open={open}
        onClose={() => setOpen(false)}
      />
    </Screen>
  )
}
