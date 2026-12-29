import { authorizedAPI } from '@/config/axios.config'
import { unwrap, type ApiEnvelope } from '@/lib/api-envelope'

import type { Table, TableOrder, TableState } from '../interfaces'

export const tableService = {
  async list(): Promise<Table[]> {
    const res = await authorizedAPI.get<ApiEnvelope<{ tables: Table[] | null }>>('/tables')
    return unwrap(res.data).tables ?? []
  },

  async setState(id: string, state: TableState): Promise<Table> {
    const res = await authorizedAPI.put<ApiEnvelope<Table>>(`/tables/${id}/state`, {
      state,
      held_until: null,
    })
    return unwrap(res.data)
  },

  async release(id: string): Promise<Table> {
    return unwrap((await authorizedAPI.post<ApiEnvelope<Table>>(`/tables/${id}/release`, {})).data)
  },

  /** Orders that still keep a table busy. */
  async currentOrders(): Promise<TableOrder[]> {
    const res = await authorizedAPI.get<ApiEnvelope<{ orders: TableOrder[] | null }>>('/orders', {
      params: { type: 'dine_in' },
    })
    return (unwrap(res.data).orders ?? []).filter(
      (o) => o.status !== 'completed' && o.status !== 'cancelled',
    )
  },
}
