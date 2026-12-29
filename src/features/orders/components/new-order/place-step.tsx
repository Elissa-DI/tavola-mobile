import { Check, ChevronRight, ShoppingBag } from 'lucide-react-native'
import { useMemo, useState } from 'react'
import { FlatList, View } from 'react-native'

import { EmptyState, ErrorState, SearchInput } from '@/components/common'
import { Enter } from '@/components/motion/enter'
import { PressableScale } from '@/components/motion/pressable-scale'
import { Icon, Skeleton, Text } from '@/components/ui'
import { STATE_LOOK, useTables, type Table } from '@/features/tables'
import { cn } from '@/lib/cn'
import { tableTitle } from '@/lib/format'

/** Search is only worth the space in a venue with many tables. */
const SEARCH_FROM = 12

function Tile({
  table,
  selected,
  onPress,
}: {
  table: Table
  selected: boolean
  onPress: () => void
}) {
  const look = STATE_LOOK[table.state]
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={`${tableTitle(table.label)}, ${look.label}`}
      accessibilityState={{ selected }}
      className={cn(
        'h-28 justify-between rounded-3xl border-2 bg-card p-3',
        selected ? 'border-primary bg-primary/10' : 'border-border',
      )}
    >
      <Text numberOfLines={2} className="font-display-bold text-xl leading-6">
        {table.label}
      </Text>
      <View className="flex-row items-center gap-1">
        <Icon
          as={selected ? Check : look.icon}
          size={14}
          className={
            table.state === 'ordering'
              ? 'text-primary'
              : table.state === 'bill_requested'
                ? 'text-warning'
                : look.tint
          }
        />
        <Text variant="caption" tone="muted" numberOfLines={1} className="flex-1">
          {look.label}
        </Text>
      </View>
    </PressableScale>
  )
}

/** The first question of an order. One tap answers it. */
export function PlaceStep({
  tableId,
  takeaway,
  onPick,
}: {
  tableId: string | null
  takeaway: boolean
  onPick: (
    place: { type: 'dine_in'; tableId: string } | { type: 'takeaway'; tableId: null },
  ) => void
}) {
  const query = useTables()
  const [search, setSearch] = useState('')
  const usable = useMemo(
    () =>
      (query.data ?? [])
        .filter((t) => t.active && t.state !== 'out_of_service')
        .sort(
          (a, b) =>
            a.zone.localeCompare(b.zone) ||
            a.label.localeCompare(b.label, undefined, { numeric: true }),
        ),
    [query.data],
  )
  const words = search.trim().toLowerCase()
  const shown = usable.filter((t) => `${t.label} ${t.zone}`.toLowerCase().includes(words))

  return (
    <FlatList
      data={shown}
      numColumns={3}
      keyExtractor={(t) => t.id}
      className="-mx-5 flex-1"
      contentContainerClassName="grow px-3.5 pb-10"
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      renderItem={({ item, index }) => (
        <Enter index={index + 1} className="w-1/3 p-1.5">
          <Tile
            table={item}
            selected={!takeaway && item.id === tableId}
            onPress={() => onPick({ type: 'dine_in', tableId: item.id })}
          />
        </Enter>
      )}
      ListHeaderComponent={
        <View className="gap-6 px-1.5 pb-3">
          <Enter>
            <PressableScale
              onPress={() => onPick({ type: 'takeaway', tableId: null })}
              accessibilityLabel="Takeaway"
              accessibilityState={{ selected: takeaway }}
              className="flex-row items-center gap-4 rounded-3xl bg-champagne p-4"
            >
              <View className="h-12 w-12 items-center justify-center rounded-full bg-champagne-foreground/10">
                <Icon as={ShoppingBag} size={22} className="text-champagne-foreground" />
              </View>
              <View className="flex-1">
                <Text className="font-display text-xl leading-7 text-champagne-foreground">
                  Takeaway
                </Text>
                <Text variant="label" className="font-sans text-champagne-foreground/75">
                  The guest picks it up
                </Text>
              </View>
              <Icon as={ChevronRight} className="text-champagne-foreground/60" />
            </PressableScale>
          </Enter>
          <Text variant="heading">Tables</Text>
          {usable.length >= SEARCH_FROM && (
            <SearchInput value={search} onChange={setSearch} placeholder="Search a table or zone" />
          )}
        </View>
      }
      ListEmptyComponent={
        query.isLoading ? (
          <View className="flex-row flex-wrap">
            {Array.from({ length: 9 }, (_, i) => (
              <View key={i} className="w-1/3 p-1.5">
                <Skeleton className="h-28 rounded-3xl" />
              </View>
            ))}
          </View>
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <EmptyState
            icon={ShoppingBag}
            title={words ? 'No table matches' : 'No tables in service'}
            message={words ? undefined : 'Choose takeaway, or ask a manager to add tables.'}
          />
        )
      }
    />
  )
}
