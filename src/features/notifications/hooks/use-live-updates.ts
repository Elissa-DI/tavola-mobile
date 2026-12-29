import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { AppState } from 'react-native'

import { endExpiredSession, getAccessToken, refreshSession } from '@/config/axios.config'
import { queryKeys } from '@/lib/query-keys'
import { SessionEndedError } from '@/lib/session-refresh'

import { notificationsService } from '../api/notifications.service'
import type { News, NotificationItem } from '../interfaces'
import { isNews } from '../lib/foreground'
import { openRealtime, type RealtimeMessage } from '../lib/realtime'
import { refreshBehind, refreshCalls, refreshOrders, refreshShifts } from '../lib/refresh'
import { useIsWorking } from './use-notifications'

const inbox = queryKeys.notifications.all

export const newsOf = (item: NotificationItem): News => ({
  ...item,
  order_id: item.metadata?.order_id,
})

const session = {
  getToken: getAccessToken,
  refreshToken: async (stale?: string) => {
    try {
      return await refreshSession(stale)
    } catch (error) {
      if (error instanceof SessionEndedError) endExpiredSession()
      throw error
    }
  },
}

/**
 * Keeps the live stream open while a signed-in person has the app on screen, and
 * hands every new notification to `announce` once. In the background the phone
 * would cut the connection anyway; push takes over there.
 */
export function useLiveUpdates(announce: (news: News[]) => void) {
  const working = useIsWorking()
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!working) return

    // An order sent while the connection was down must still be heard.
    const catchUp = async () => {
      const before = queryClient.getQueryData<NotificationItem[]>(inbox)
      if (!before) return queryClient.invalidateQueries({ queryKey: inbox })
      const known = new Set(before.map((n) => n.id))
      const now = await queryClient.fetchQuery({
        queryKey: inbox,
        queryFn: notificationsService.list,
        staleTime: 0,
      })
      const missed = now.filter((n) => !known.has(n.id) && !n.read_at && isNews(n.id))
      if (missed.length > 0) announce(missed.map(newsOf))
    }

    const onOpen = () => {
      catchUp().catch(() => queryClient.invalidateQueries({ queryKey: inbox }))
      refreshOrders(queryClient)
      refreshCalls(queryClient)
      refreshShifts(queryClient)
    }

    const onMessage = (msg: RealtimeMessage) => {
      if (msg.type === 'orders.changed') return refreshOrders(queryClient)
      if (msg.type === 'calls.changed') return refreshCalls(queryClient)
      if (msg.type !== 'notification' || !msg.data) return
      const item = msg.data as NotificationItem
      // Without a list a fetch is on its way that will include this one.
      queryClient.setQueryData<NotificationItem[]>(inbox, (old) =>
        !old || old.some((n) => n.id === item.id) ? old : [item, ...old],
      )
      refreshBehind(queryClient, newsOf(item))
      if (isNews(item.id)) announce([newsOf(item)])
    }

    let stop: (() => void) | null = null
    const follow = (state: string) => {
      // "inactive" is a moment on iOS, e.g. a pulled down control centre.
      if (state === 'active') stop ??= openRealtime(session, { onOpen, onMessage })
      else if (state === 'background') {
        stop?.()
        stop = null
      }
    }
    follow(AppState.currentState ?? 'active')
    const sub = AppState.addEventListener('change', follow)
    return () => {
      sub.remove()
      stop?.()
      // The next person on this phone must not see this inbox.
      if (!getAccessToken()) queryClient.removeQueries({ queryKey: inbox })
    }
  }, [working, queryClient, announce])
}
