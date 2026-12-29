/** One line of the inbox. Mirrors tavola-backend internal/domain/notification.go. */
export interface NotificationItem {
  id: string
  /** What happened, e.g. "ticket_assigned". Decides sound, icon and colour. */
  kind?: string
  title: string
  body: string
  read_at?: string | null
  created_at: string
  /** A path of the staff web app; `lib/links.ts` finds the screen for it. */
  web_link?: string | null
  mobile_link?: string | null
  metadata?: { order_id?: string; call_id?: string; [key: string]: unknown } | null
}

/** News in one shape, whether it came by push, by websocket or from the inbox. */
export interface News {
  /** Missing on news about a guest's own order: that is not in any inbox. */
  id?: string
  kind?: string
  title: string
  body: string
  web_link?: string | null
  mobile_link?: string | null
  order_id?: string
}
