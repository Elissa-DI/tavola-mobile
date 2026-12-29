import * as Notifications from 'expo-notifications'
import { Platform } from 'react-native'

import type { News } from '../interfaces'
import { channelFor, soundFile, type Channel } from './channels'

/** Marks the notifications this app sends to itself, only to play a sound. */
const RING = 'ring'
const SILENT = {
  shouldShowBanner: false,
  shouldShowList: false,
  shouldPlaySound: false,
  shouldSetBadge: false,
}

const seen = new Set<string>()

/** The same news comes by push and by websocket. Only the first one counts. */
export function isNews(id: string): boolean {
  if (seen.has(id)) return false
  seen.add(id)
  if (seen.size > 200) seen.delete([...seen][0])
  return true
}

const text = (value: unknown) => (typeof value === 'string' ? value : undefined)

export const isRing = ({ request }: Notifications.Notification) =>
  request.content.data?.[RING] === '1'

/** Reads a push. Its data comes from outside, so only plain texts are taken. */
export function readPush({ request }: Notifications.Notification): News {
  const { title, body, data } = request.content
  return {
    id: text(data?.notification_id),
    kind: text(data?.kind),
    web_link: text(data?.web_link),
    mobile_link: text(data?.mobile_link),
    order_id: text(data?.order_id),
    title: title ?? '',
    body: body ?? '',
  }
}

/** Plays a channel's sound. The phone does it, so no audio package is needed. */
export async function ring(channel: Channel): Promise<void> {
  if (Platform.OS === 'web') return
  try {
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Tavola', sound: soundFile(channel), data: { [RING]: '1' } },
      trigger: { channelId: channel },
    })
  } catch {
    // Not allowed to: the message is still on screen.
  }
}

export function ringFor(kind?: string) {
  const channel = channelFor(kind)
  if (channel) void ring(channel)
}

/** While the app is open the phone shows no banner of its own: `announce` does. */
export function takeOverForeground(announce: (news: News) => void): () => void {
  if (Platform.OS === 'web') return () => undefined
  Notifications.setNotificationHandler({
    handleNotification: async (notification) => {
      if (isRing(notification)) return { ...SILENT, shouldPlaySound: true }
      const news = readPush(notification)
      if (isNews(news.id ?? notification.request.identifier)) announce(news)
      return SILENT
    },
  })
  return () => Notifications.setNotificationHandler(null)
}
