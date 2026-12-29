import { publicAPI } from '@/config/axios.config'
import { unwrap, type ApiEnvelope } from '@/lib/api-envelope'

import type {
  CallWaiterResult,
  GuestMenu,
  GuestOrderPayload,
  TableInfo,
  TrackedOrder,
} from '../interfaces'

const venuePath = (slug: string) => `/public/venues/${encodeURIComponent(slug)}`
const tablePath = (slug: string, code: string) =>
  `${venuePath(slug)}/tables/${encodeURIComponent(code)}`

/** Everything a guest can do. No account, so no token either. */
export const guestService = {
  async menu(slug: string, signal?: AbortSignal): Promise<GuestMenu> {
    const res = await publicAPI.get<ApiEnvelope<GuestMenu>>(`${venuePath(slug)}/menu`, { signal })
    const menu = unwrap(res.data)
    const categories = (menu.categories ?? []).map((c) => ({ ...c, items: c.items ?? [] }))
    return { ...menu, categories }
  },

  async table(slug: string, code: string, signal?: AbortSignal): Promise<TableInfo> {
    const res = await publicAPI.get<ApiEnvelope<TableInfo>>(tablePath(slug, code), { signal })
    return unwrap(res.data)
  },

  async callWaiter(slug: string, code: string, note: string): Promise<CallWaiterResult> {
    const res = await publicAPI.post<ApiEnvelope<CallWaiterResult>>(
      `${tablePath(slug, code)}/call-waiter`,
      note ? { note } : {},
    )
    return unwrap(res.data)
  },

  async placeOrder(slug: string, code: string, body: GuestOrderPayload): Promise<TrackedOrder> {
    const res = await publicAPI.post<ApiEnvelope<TrackedOrder>>(
      `${tablePath(slug, code)}/orders`,
      body,
    )
    return unwrap(res.data)
  },

  async trackOrder(slug: string, token: string, signal?: AbortSignal): Promise<TrackedOrder> {
    const res = await publicAPI.get<ApiEnvelope<TrackedOrder>>(
      `${venuePath(slug)}/orders/${encodeURIComponent(token)}`,
      { signal },
    )
    return unwrap(res.data)
  },
}
