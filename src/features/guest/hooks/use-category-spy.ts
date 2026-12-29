import { useCallback, useRef, useState } from 'react'
import type { FlatList, ListViewToken } from 'react-native'
import { useReducedMotion } from 'react-native-reanimated'

import { categoryOf, type MenuRow } from '../lib/menu-rows'

/** Height of the category bar, which covers the top of the list. */
export const BAR_HEIGHT = 68

/** Time for a jump to finish before scrolling decides the category again. */
const JUMP_MS = 900

/** Keeps the category chips and the menu in step, both ways. */
export function useCategorySpy(rows: MenuRow[]) {
  const list = useRef<FlatList<MenuRow>>(null)
  const jumpingUntil = useRef(0)
  const still = useReducedMotion()
  const [active, setActive] = useState<string | null>(null)

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ListViewToken[] }) => {
      if (Date.now() < jumpingUntil.current) return
      const first = viewableItems
        .map((v) => categoryOf(v.item as MenuRow))
        .find((id) => id !== null)
      if (first) setActive(first)
    },
    [],
  )

  const scrollTo = (index: number, animated: boolean) =>
    list.current?.scrollToIndex({ index, animated, viewOffset: BAR_HEIGHT })

  const jump = (categoryId: string) => {
    const index = rows.findIndex((r) => r.kind === 'title' && r.category.id === categoryId)
    if (index < 0) return
    jumpingUntil.current = Date.now() + JUMP_MS
    setActive(categoryId)
    scrollTo(index, !still)
  }

  /** Rows far down are not measured yet: go near, then try again. */
  const onScrollToIndexFailed = (info: { index: number; averageItemLength: number }) => {
    list.current?.scrollToOffset({ offset: info.averageItemLength * info.index, animated: false })
    setTimeout(() => scrollTo(info.index, false), 80)
  }

  return { list, active, jump, onViewableItemsChanged, onScrollToIndexFailed }
}
