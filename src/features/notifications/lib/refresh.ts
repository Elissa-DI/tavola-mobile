import type { QueryClient, QueryKey } from '@tanstack/react-query'

import { queryKeys } from '@/lib/query-keys'

import type { News } from '../interfaces'

const { orders, tables, shifts, notifications } = queryKeys

const stale = (client: QueryClient, keys: readonly QueryKey[]) => {
  for (const queryKey of keys) void client.invalidateQueries({ queryKey })
}

/** Orders drive tickets and table states, so they go stale together. */
export const refreshOrders = (client: QueryClient) =>
  stale(client, [orders.all, orders.myTickets, tables.all])

export const refreshCalls = (client: QueryClient) => stale(client, [orders.calls])

/** A shift that starts or ends also switches its person on or off. */
export const refreshShifts = (client: QueryClient) =>
  stale(client, [shifts.mine, orders.availability])

export const refreshInbox = (client: QueryClient) => stale(client, [notifications.all])

/** A notification means that the data behind it just changed. */
export function refreshBehind(client: QueryClient, { web_link, kind }: News) {
  if (web_link?.startsWith('/calls')) refreshCalls(client)
  if (web_link?.startsWith('/orders') || web_link?.startsWith('/board')) refreshOrders(client)
  if (web_link?.startsWith('/shifts') || kind === 'shift_change') refreshShifts(client)
  if (kind === 'guest_order') stale(client, [['guest', 'order']])
}
