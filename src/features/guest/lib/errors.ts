import { getApiErrorMessage, statusOf } from '@/lib/api-error'

/** What to tell the guest when an order does not go through. */
export function describeOrderFailure(error: unknown): string {
  const status = statusOf(error)
  if (status === 429)
    return 'A lot of orders came from this table just now. Wait a minute and try again.'
  if (status === 404)
    return 'This table code is no longer active. Please order with a member of staff.'
  if (status !== undefined && status < 500)
    return getApiErrorMessage(error, 'Your order did not go through. Please try again.')
  return 'We could not confirm your order. Check your connection and try again: it will not be sent twice.'
}

/** What to tell the guest when a waiter could not be called. */
export function describeCallFailure(error: unknown): string {
  const status = statusOf(error)
  if (status === 404)
    return 'This table code is no longer active, so nobody was called. Please ask a member of staff.'
  if (status !== undefined && status < 500)
    return getApiErrorMessage(error, 'Your call did not go through. Please try again.')
  return 'We could not confirm your call. Check your connection and try again.'
}
