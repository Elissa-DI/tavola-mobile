import { SearchX, UtensilsCrossed } from 'lucide-react-native'
import { useState } from 'react'
import { ScrollView, SectionList, View } from 'react-native'

import { EmptyState, ErrorState, SearchInput } from '@/components/common'
import { Chip, SkeletonList, Text } from '@/components/ui'

import { useMenuSections } from '../../hooks/use-menu'
import type { MenuItem } from '../../interfaces'
import { useDraft } from '../../store/draft.store'
import { DishRow } from './dish-row'

/** The menu: search, one tap per category, dishes in big rows. */
export function MenuStep({
  busyId,
  onOpen,
  onAdd,
}: {
  /** The dish that is being loaded. */
  busyId?: string
  onOpen: (item: MenuItem) => void
  onAdd: (item: MenuItem) => void
}) {
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const menu = useMenuSections(search, categoryId)
  const lines = useDraft((s) => s.lines)
  const countOf = (id: string) =>
    lines.reduce((sum, l) => sum + (l.menu_item_id === id ? l.quantity : 0), 0)

  const choose = (id: string | null) => {
    setCategoryId(id)
    setSearch('')
  }

  return (
    <View className="flex-1 gap-3">
      <SearchInput value={search} onChange={setSearch} placeholder="Search a dish or drink" />
      {menu.categories.length > 1 && (
        <View className="-mx-5 h-11">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerClassName="gap-2 px-5"
          >
            <Chip
              label="Everything"
              selected={!search && categoryId === null}
              onPress={() => choose(null)}
            />
            {menu.categories.map((c) => (
              <Chip
                key={c.id}
                label={c.title}
                selected={!search && categoryId === c.id}
                onPress={() => choose(c.id)}
              />
            ))}
          </ScrollView>
        </View>
      )}
      <View className="flex-1">
        <SectionList
          sections={menu.sections}
          keyExtractor={(item) => item.id}
          className="flex-1"
          ListFooterComponent={<View className="h-6" />}
          stickySectionHeadersEnabled={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          renderSectionHeader={({ section }) => (
            <Text variant="title" className="pb-3 pt-4">
              {section.title}
            </Text>
          )}
          renderItem={({ item }) => (
            <DishRow
              item={item}
              inDraft={countOf(item.id)}
              busy={busyId === item.id}
              onOpen={() => onOpen(item)}
              onAdd={() => onAdd(item)}
            />
          )}
          ListEmptyComponent={
            menu.loading ? (
              <SkeletonList rows={5} className="mt-1 h-28 rounded-4xl" />
            ) : menu.error ? (
              <ErrorState error={menu.error} onRetry={menu.retry} />
            ) : search ? (
              <EmptyState
                icon={SearchX}
                title="Not on the menu"
                message={`Nothing matches "${search.trim()}".`}
                action={{ label: 'Clear search', onPress: () => setSearch('') }}
              />
            ) : (
              <EmptyState
                icon={UtensilsCrossed}
                title="The menu is empty"
                message="A manager can add dishes on the web."
              />
            )
          }
        />
      </View>
    </View>
  )
}
