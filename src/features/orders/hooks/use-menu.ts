import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'

import { queryKeys } from '@/lib/query-keys'

import { menuService } from '../api/menu.service'
import type { MenuItem } from '../interfaces'

export interface MenuSection {
  id: string
  title: string
  data: MenuItem[]
}

/** The menu by category. Dishes that are off stay visible, at the end. */
export function useMenuSections(search: string, categoryId: string | null) {
  const categories = useQuery({
    queryKey: queryKeys.menu.categories,
    queryFn: menuService.categories,
    staleTime: 5 * 60_000,
  })
  const items = useQuery({ queryKey: queryKeys.menu.items, queryFn: menuService.items })

  const all = useMemo<MenuSection[]>(
    () =>
      (categories.data ?? [])
        .filter((c) => c.active)
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((c) => ({
          id: c.id,
          title: c.name,
          data: (items.data ?? [])
            .filter((i) => i.category_id === c.id)
            .sort(
              (a, b) => Number(b.available) - Number(a.available) || a.sort_order - b.sort_order,
            ),
        }))
        .filter((section) => section.data.length > 0),
    [categories.data, items.data],
  )

  const query = search.trim().toLowerCase()
  const sections = useMemo(() => {
    // A search looks through the whole menu, whichever category is open.
    if (!query) return categoryId ? all.filter((s) => s.id === categoryId) : all
    return all
      .map((s) => ({
        ...s,
        data: s.data.filter((i) => `${i.name} ${i.description}`.toLowerCase().includes(query)),
      }))
      .filter((s) => s.data.length > 0)
  }, [all, query, categoryId])

  return {
    categories: all,
    sections,
    loading: categories.isLoading || items.isLoading,
    error: categories.error ?? items.error,
    retry: () => {
      void categories.refetch()
      void items.refetch()
    },
  }
}

/** Loads a dish with its sizes and options, which the list does not carry. */
export function useFetchDish() {
  const client = useQueryClient()
  return (id: string, fresh = false) =>
    client.fetchQuery({
      queryKey: [...queryKeys.menu.items, id],
      queryFn: () => menuService.item(id),
      staleTime: fresh ? 0 : 60_000,
    })
}
