/** Every API answer is wrapped in this. */
export interface ApiEnvelope<T> {
  success: boolean
  message?: string
  data?: T
  error?: unknown
}

/** A 200 without a payload (e.g. a Wi-Fi sign-in page) is a failure too. */
export function unwrap<T>(envelope: ApiEnvelope<T> | undefined): T {
  if (!envelope || envelope.data === undefined) {
    throw new Error('Unexpected answer from the server')
  }
  return envelope.data
}
