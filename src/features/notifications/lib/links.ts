import type { Href } from 'expo-router'

import type { News } from '../interfaces'

const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}'
const ORDER_ID = new RegExp(`^${UUID}$`, 'i')
const ORDER_LINK = new RegExp(`^/orders/(${UUID})$`, 'i')
const TRACK_LINK = /^tavola:\/\/track\/([a-z0-9][a-z0-9-]{0,99})\/([A-Za-z0-9_-]{16,128})$/

export interface Destination {
  href: Href
  /** The path once it is open, to notice that the person is already there. */
  path: string
  /** Staff screens need a sign-in first. */
  staff: boolean
}

const order = (id: string): Destination => ({
  href: { pathname: '/order/[id]', params: { id } },
  path: `/order/${id}`,
  staff: true,
})

/**
 * The screen behind a notification. Anyone who learns this phone's token can send
 * to it, so only these exact shapes lead anywhere. The rest opens the inbox.
 */
export function destinationOf(
  news: Pick<News, 'web_link' | 'mobile_link' | 'order_id'>,
): Destination {
  const track = TRACK_LINK.exec(news.mobile_link ?? '')
  if (track) {
    const [, slug, token] = track
    return {
      href: { pathname: '/track/[slug]/[token]', params: { slug, token } },
      path: `/track/${slug}/${token}`,
      staff: false,
    }
  }
  const link = news.web_link ?? ''
  const linked = ORDER_LINK.exec(link)
  if (linked) return order(linked[1])
  // The kitchen board has no screen here; the order itself says the same.
  if (link === '/board' && news.order_id && ORDER_ID.test(news.order_id)) {
    return order(news.order_id)
  }
  if (link === '/calls') return { href: '/calls', path: '/calls', staff: true }
  if (link === '/shifts/mine') return { href: '/shifts', path: '/shifts', staff: true }
  return { href: '/notifications', path: '/notifications', staff: true }
}
