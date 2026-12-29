import { usePathname, useRouter } from 'expo-router'
import { useCallback, useEffect, useRef } from 'react'

import { useSession } from '@/store/session.store'

import type { News } from '../interfaces'
import { destinationOf } from '../lib/links'
import { useMarkSeen } from './use-notifications'

/** Marks a notification seen and goes to its screen. The function never changes. */
export function useOpenNews() {
  const router = useRouter()
  const markSeen = useMarkSeen()
  const path = usePathname()
  const here = useRef(path)
  useEffect(() => {
    here.current = path
  }, [path])

  return useCallback(
    (news: Pick<News, 'id' | 'web_link' | 'mobile_link' | 'order_id'>) => {
      const signedIn = useSession.getState().accessToken !== null
      const to = destinationOf(news)
      if (news.id && signedIn) void markSeen([news.id])
      if (to.staff && !signedIn) {
        if (here.current !== '/sign-in') router.push('/sign-in')
      } else if (here.current !== to.path) {
        router.push(to.href)
      }
    },
    [router, markSeen],
  )
}
