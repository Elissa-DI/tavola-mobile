import { useIsFocused } from 'expo-router'
import { useEffect, useRef, useState } from 'react'

import type { NotificationItem } from '../interfaces'
import { useMarkSeen } from './use-notifications'

/**
 * Marks what the open inbox shows as read. Returns the ids that were new, so they
 * stay highlighted until the person leaves the inbox.
 */
export function useSeenOnOpen(items: NotificationItem[] | undefined): Set<string> {
  const focused = useIsFocused()
  const markSeen = useMarkSeen()
  const [fresh, setFresh] = useState<Set<string>>(() => new Set())
  // Each id is sent once a visit: a failed request must not repeat without end.
  const sent = useRef(new Set<string>())

  useEffect(() => {
    if (!focused || !items) return
    const ids = items.filter((n) => !n.read_at && !sent.current.has(n.id)).map((n) => n.id)
    if (ids.length === 0) return
    ids.forEach((id) => sent.current.add(id))
    setFresh((old) => new Set([...old, ...ids]))
    void markSeen(ids)
  }, [focused, items, markSeen])

  return fresh
}
