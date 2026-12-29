import * as Notifications from 'expo-notifications'
import { usePathname } from 'expo-router'
import { useEffect, useRef, useState } from 'react'
import { AppState, Platform } from 'react-native'

import { decodeJwt } from '@/lib/jwt'
import { useApp } from '@/store/app.store'
import { useSession } from '@/store/session.store'

import type { News } from '../interfaces'
import { isRing, readPush } from '../lib/foreground'
import { forgetStaff, pushReady, readPermission, registerStaffPush, renewPush } from '../lib/push'
import { useIsWorking, useUnreadCount } from './use-notifications'

/** Long enough to look around after signing in, before anything is asked. */
const SETTLE_MS = 2500

/** True once the first screen is open, so there is something to go on top of. */
const useIsOpened = () => {
  const path = usePathname()
  return useApp((s) => s.onboarded) && path !== '/'
}

/** Registers this phone for whoever is signed in, once per session. */
export function useStaffPush() {
  const working = useIsWorking()
  const opened = useIsOpened()
  const session = useSession((s) => decodeJwt(s.accessToken)?.sid)

  useEffect(() => {
    if (!session) void forgetStaff().catch(() => undefined)
  }, [session])

  useEffect(() => {
    if (!pushReady || !working || !opened || !session) return
    let done = false
    const run = async () => {
      if (!done) done = await registerStaffPush()
    }
    const timer = setTimeout(run, SETTLE_MS)
    // Back from the phone's settings, or online again.
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return
      void readPermission().catch(() => undefined)
      void run()
    })
    return () => {
      clearTimeout(timer)
      sub.remove()
    }
  }, [working, opened, session])

  useEffect(() => {
    if (!pushReady) return
    let last: unknown
    const sub = Notifications.addPushTokenListener((device) => {
      if (device.data === last) return
      last = device.data
      renewPush(device).catch(() => undefined)
    })
    return () => sub.remove()
  }, [])
}

/** The number on the app icon follows the inbox. */
export function useBadge() {
  const unread = useUnreadCount()
  useEffect(() => {
    if (Platform.OS !== 'web') Notifications.setBadgeCountAsync(unread).catch(() => undefined)
  }, [unread])
}

/** Opens the screen behind a tapped notification, also when the tap started the app. */
export function usePushTaps(open: (news: News) => void) {
  const opened = useIsOpened()
  const pending = useRef<News | null>(null)
  const [taps, setTaps] = useState(0)

  useEffect(() => {
    if (Platform.OS === 'web') return
    const take = (response: Notifications.NotificationResponse | null) => {
      if (!response) return
      Notifications.clearLastNotificationResponse()
      if (isRing(response.notification)) return
      pending.current = readPush(response.notification)
      setTaps((n) => n + 1)
    }
    take(Notifications.getLastNotificationResponse())
    const sub = Notifications.addNotificationResponseReceivedListener(take)
    return () => sub.remove()
  }, [])

  // Not before the app chose its first screen, which would replace this one.
  useEffect(() => {
    const news = pending.current
    if (!opened || !news) return
    pending.current = null
    open(news)
  }, [opened, taps, open])
}
