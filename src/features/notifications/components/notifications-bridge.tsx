import { useQueryClient } from '@tanstack/react-query'
import { usePathname } from 'expo-router'
import { useCallback, useEffect, useRef } from 'react'

import { toast } from '@/components/common'

import { useLiveUpdates } from '../hooks/use-live-updates'
import { useOpenNews } from '../hooks/use-open-news'
import { useBadge, usePushTaps, useStaffPush } from '../hooks/use-push'
import type { News } from '../interfaces'
import { ringFor, takeOverForeground } from '../lib/foreground'
import { refreshBehind, refreshInbox } from '../lib/refresh'
import { PermissionSheet } from './permission-sheet'

/** Mounted once. Connects push, the live stream and taps on notifications to the app. */
export function NotificationsBridge() {
  const queryClient = useQueryClient()
  const open = useOpenNews()
  const path = usePathname()
  const inInbox = useRef(false)
  useEffect(() => {
    inInbox.current = path === '/notifications'
  }, [path])

  /** News while the app is open: a sound and a line at the top. Newest first. */
  const announce = useCallback(
    (news: News[]) => {
      const [latest] = news
      ringFor(latest.kind)
      if (inInbox.current && latest.id) return // it appears in the list right there
      if (news.length === 1) toast.notice(latest.title, latest.body, () => open(latest))
      else toast.notice(`${news.length} new notifications`, latest.title, () => open({}))
    },
    [open],
  )

  useEffect(
    () =>
      takeOverForeground((news) => {
        if (news.id) refreshInbox(queryClient)
        refreshBehind(queryClient, news)
        announce([news])
      }),
    [announce, queryClient],
  )

  useLiveUpdates(announce)
  usePushTaps(open)
  useStaffPush()
  useBadge()

  return <PermissionSheet />
}
