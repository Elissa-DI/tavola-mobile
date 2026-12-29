import { useMutation } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'

import { statusOf } from '@/lib/api-error'
import { haptics } from '@/lib/haptics'

import { guestService } from '../api/guest.service'
import type { CallWaiterResult } from '../interfaces'
import { describeCallFailure } from '../lib/errors'
import { useGuestProfile, type CallRecord } from '../store/guest-profile.store'

/** Pause between two calls from the same phone. */
const COOLDOWN_SECONDS = 45
/** The server's rate-limit window, which every extra attempt restarts. */
const RATE_LIMIT_SECONDS = 60

/** Whole seconds left until `until`, rendering again while it runs. */
function useSecondsLeft(until: number): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (until <= Date.now()) return
    const timer = setInterval(() => {
      setNow(Date.now())
      if (Date.now() >= until) clearInterval(timer)
    }, 500)
    return () => clearInterval(timer)
  }, [until])
  return Math.max(0, Math.ceil((until - now) / 1000))
}

export function useCallWaiter(slug: string, code: string) {
  const place = `${slug}/${code}`
  const saved = useGuestProfile((s) => s.call)
  const setCall = useGuestProfile((s) => s.setCall)
  const record = saved?.place === place ? saved : null
  // The clock starts a moment late, so never show more than the whole pause.
  const secondsLeft = Math.min(record?.seconds ?? 0, useSecondsLeft(record?.until ?? 0))
  const inFlight = useRef(false)

  const hold = (seconds: number, outcome: CallRecord['outcome']) =>
    setCall({ place, until: Date.now() + seconds * 1000, seconds, outcome })

  const mutation = useMutation({
    mutationFn: (note: string) => guestService.callWaiter(slug, code, note),
    // Never queue a call made offline: it would fire long after the guest left.
    networkMode: 'always',
    onSuccess: ({ waiter_notified, message }) => {
      haptics.success()
      hold(COOLDOWN_SECONDS, { waiter_notified, message })
    },
    onError: (error) => {
      haptics.error()
      if (statusOf(error) === 429) hold(RATE_LIMIT_SECONDS, null)
    },
    onSettled: () => {
      inFlight.current = false
    },
  })

  const call = (note: string, onSent?: (answer: CallWaiterResult) => void) => {
    // The ref closes the gap between a double tap and the disabled button.
    if (inFlight.current || secondsLeft > 0) return
    inFlight.current = true
    mutation.mutate(note, { onSuccess: onSent })
  }

  const cooling = secondsLeft > 0
  return {
    call,
    calling: mutation.isPending,
    cooling,
    secondsLeft,
    /** 1 right after a call, 0 when the next one is allowed. */
    remaining: cooling && record ? secondsLeft / record.seconds : 0,
    outcome: cooling ? (record?.outcome ?? null) : null,
    rateLimited: cooling && record?.outcome === null,
    failure:
      mutation.isError && statusOf(mutation.error) !== 429
        ? describeCallFailure(mutation.error)
        : null,
  }
}
