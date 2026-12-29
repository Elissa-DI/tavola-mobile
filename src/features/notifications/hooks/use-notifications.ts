import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'

import { queryKeys } from '@/lib/query-keys'
import { useSession } from '@/store/session.store'

import { notificationsService } from '../api/notifications.service'
import type { NotificationItem } from '../interfaces'

const inbox = queryKeys.notifications.all

/** Signed in and allowed past the temporary password. */
export const useIsWorking = () => useSession((s) => s.accessToken !== null && !s.mustChangePassword)

export function useNotifications() {
  return useQuery({
    queryKey: inbox,
    queryFn: notificationsService.list,
    staleTime: 30_000,
    enabled: useIsWorking(),
  })
}

export function useUnreadCount(): number {
  const { data } = useNotifications()
  return data?.filter((n) => !n.read_at).length ?? 0
}

/** Seeing a notification is enough: there is no button for it. */
export function useMarkSeen() {
  const queryClient = useQueryClient()
  return useCallback(
    async (ids: string[]) => {
      if (ids.length === 0) return
      await queryClient.cancelQueries({ queryKey: inbox })
      const now = new Date().toISOString()
      queryClient.setQueryData<NotificationItem[]>(inbox, (old) =>
        old?.map((n) => (ids.includes(n.id) && !n.read_at ? { ...n, read_at: now } : n)),
      )
      try {
        await notificationsService.markSeen(ids)
      } catch {
        // They come back as unread and are tried again on the next visit.
        await queryClient.invalidateQueries({ queryKey: inbox })
      }
    },
    [queryClient],
  )
}
