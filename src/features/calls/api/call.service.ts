import { authorizedAPI } from '@/config/axios.config'
import { unwrap, type ApiEnvelope } from '@/lib/api-envelope'

import type { WaiterCall } from '../interfaces'

type CallList = ApiEnvelope<{ calls: WaiterCall[] | null }>

/** Guests calling a waiter from their table. Both lists hold unresolved calls only. */
export const callService = {
  async mine(): Promise<WaiterCall[]> {
    return unwrap((await authorizedAPI.get<CallList>('/me/calls')).data).calls ?? []
  },

  async open(): Promise<WaiterCall[]> {
    return unwrap((await authorizedAPI.get<CallList>('/calls')).data).calls ?? []
  },

  async acknowledge(id: string): Promise<WaiterCall> {
    const res = await authorizedAPI.post<ApiEnvelope<WaiterCall>>(`/calls/${id}/acknowledge`, {})
    return unwrap(res.data)
  },

  async resolve(id: string): Promise<WaiterCall> {
    const res = await authorizedAPI.post<ApiEnvelope<WaiterCall>>(`/calls/${id}/resolve`, {})
    return unwrap(res.data)
  },
}
