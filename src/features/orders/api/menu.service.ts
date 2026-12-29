import { authorizedAPI } from '@/config/axios.config'
import { unwrap, type ApiEnvelope } from '@/lib/api-envelope'

import type { MenuCategory, MenuItem } from '../interfaces'

export const menuService = {
  async categories(): Promise<MenuCategory[]> {
    const res =
      await authorizedAPI.get<ApiEnvelope<{ categories: MenuCategory[] | null }>>(
        '/menu/categories',
      )
    return unwrap(res.data).categories ?? []
  },

  async items(): Promise<MenuItem[]> {
    const res = await authorizedAPI.get<ApiEnvelope<{ items: MenuItem[] | null }>>('/menu/items')
    return unwrap(res.data).items ?? []
  },

  /** One dish with its sizes and options. */
  async item(id: string): Promise<MenuItem> {
    return unwrap((await authorizedAPI.get<ApiEnvelope<MenuItem>>(`/menu/items/${id}`)).data)
  },
}
