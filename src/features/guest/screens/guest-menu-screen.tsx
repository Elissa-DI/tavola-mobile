import { StatusBar } from 'expo-status-bar'
import { Redirect, useIsFocused, useRouter } from 'expo-router'
import { ScanLine, SearchX, TriangleAlert, UtensilsCrossed } from 'lucide-react-native'
import { useCallback, useMemo, useState } from 'react'
import { FlatList, RefreshControl, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { EmptyState, ErrorState } from '@/components/common'

import { CartBar } from '../components/cart-bar'
import { CategoryBar } from '../components/category-bar'
import { DishRow, FeaturedDish } from '../components/dish-row'
import { MenuFilter } from '../components/filter-sheet'
import { MenuCover } from '../components/menu-cover'
import { CategoryTitle, MenuNotice, MenuSkeleton } from '../components/menu-parts'
import { useCategorySpy } from '../hooks/use-category-spy'
import { useDishSheet } from '../hooks/use-dish-sheet'
import { useGuestMenu, useTableInfo } from '../hooks/use-guest-queries'
import { usePull } from '../hooks/use-pull'
import type { GuestDish } from '../interfaces'
import { groupsOf, plainLine } from '../lib/cart-lines'
import { filterMenu, NO_FILTERS } from '../lib/menu'
import { menuRows, type MenuRow } from '../lib/menu-rows'
import { allergensOf, collectTags, dietsOf } from '../lib/menu-tags'
import { useCart } from '../store/cart.store'
import { useGuestTable, type GuestVenue } from '../store/guest-table.store'

const VIEWABILITY = { itemVisiblePercentThreshold: 60 }

export function GuestMenuScreen() {
  const venue = useGuestTable((s) => s.venue)
  return venue ? <Menu key={venue.slug} venue={venue} /> : <Redirect href="/start" />
}

function Menu({ venue }: { venue: GuestVenue }) {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const focused = useIsFocused()
  const { slug, table } = venue
  const menu = useGuestMenu(slug)
  const info = useTableInfo(slug, table?.code)
  const [filters, setFilters] = useState(NO_FILTERS)

  const pull = usePull(() => Promise.all([menu.refetch(), table && info.refetch()]))

  const closed = info.data?.state === 'out_of_service'
  const canOrder = !!table && !closed
  const lines = useCart((s) => s.lines)
  const { show, sheet } = useDishSheet(slug, canOrder)

  const categories = useMemo(() => menu.data?.categories ?? [], [menu.data])
  const dishes = useMemo(() => categories.flatMap((c) => c.items), [categories])
  const tags = useMemo(
    () => ({ diets: collectTags(dishes, dietsOf), allergens: collectTags(dishes, allergensOf) }),
    [dishes],
  )
  const shown = useMemo(() => filterMenu(categories, filters), [categories, filters])
  const rows = useMemo(() => (menu.data ? menuRows(shown) : []), [menu.data, shown])
  const { list, active, jump, onViewableItemsChanged, onScrollToIndexFailed } = useCategorySpy(rows)

  const add = useCallback(
    (dish: GuestDish) => {
      // Anything to decide is decided in the sheet.
      if ((dish.variants ?? []).length > 0 || groupsOf(dish).length > 0) show(dish)
      else useCart.getState().add(slug, plainLine(dish))
    },
    [show, slug],
  )

  const renderRow = ({ item: row }: { item: MenuRow }) => {
    if (row.kind === 'bar') return <CategoryBar categories={shown} active={active} onJump={jump} />
    if (row.kind === 'title') return <CategoryTitle category={row.category} />
    if (row.kind === 'empty') {
      return categories.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="Nothing on the menu yet"
          message="Ask a member of staff what is on today."
        />
      ) : (
        <EmptyState
          icon={SearchX}
          title="No dish matches"
          message="Try fewer words or filters, or ask your waiter for a suggestion."
          action={{ label: 'Show the whole menu', onPress: () => setFilters(NO_FILTERS) }}
        />
      )
    }
    const picked = lines.reduce(
      (sum, l) => sum + (l.menu_item_id === row.dish.id ? l.quantity : 0),
      0,
    )
    const Row = row.featured ? FeaturedDish : DishRow
    return <Row dish={row.dish} picked={picked} canOrder={canOrder} onOpen={show} onAdd={add} />
  }

  const cover = (
    <>
      <MenuCover
        venue={venue}
        query={filters.query}
        onQuery={(query) => setFilters((f) => ({ ...f, query }))}
        filterButton={
          <MenuFilter
            filters={filters}
            onChange={setFilters}
            {...tags}
            matches={shown.reduce((sum, c) => sum + c.items.length, 0)}
          />
        }
      />
      {!table && (
        <MenuNotice
          icon={ScanLine}
          text="You are only reading the menu. Scan the code on your table to order from here."
          action={{
            label: 'Scan your table',
            icon: ScanLine,
            onPress: () => router.push('/scan'),
          }}
        />
      )}
      {closed && (
        <MenuNotice
          icon={TriangleAlert}
          text="This table is not taking orders right now. Please ask a member of staff."
        />
      )}
    </>
  )

  return (
    <View className="flex-1 bg-background">
      {focused && <StatusBar style="light" />}
      <View className="bg-ink" style={{ height: insets.top }} />
      <FlatList
        ref={list}
        data={rows}
        extraData={[lines, active, canOrder]}
        keyExtractor={(row) => row.key}
        renderItem={renderRow}
        ListHeaderComponent={cover}
        ListEmptyComponent={
          menu.isError ? (
            <ErrorState error={menu.error} onRetry={() => void menu.refetch()} />
          ) : (
            <MenuSkeleton />
          )
        }
        stickyHeaderIndices={rows.length > 0 ? [1] : undefined}
        initialNumToRender={14}
        viewabilityConfig={VIEWABILITY}
        onViewableItemsChanged={onViewableItemsChanged}
        onScrollToIndexFailed={onScrollToIndexFailed}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="pb-28"
        refreshControl={<RefreshControl {...pull} />}
      />
      {canOrder && <CartBar lines={lines} />}
      {sheet}
    </View>
  )
}
