import axios, {
  AxiosHeaders,
  type AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from 'axios'

import { isTokenExpired } from '@/lib/jwt'

/**
 * Refresh-token rotation, the same rules as the web app.
 *
 * The backend rotates the refresh token on every use and treats a replayed one
 * as theft: it revokes the whole session. So a refresh must run at most once at
 * a time, across every request in flight.
 */

/** The server rejected the refresh token — the user must sign in again. */
export class SessionEndedError extends Error {
  constructor() {
    super('Session ended')
    this.name = 'SessionEndedError'
  }
}

export interface RefresherOptions {
  getAccessToken: () => string | undefined
  getRefreshToken: () => string | undefined
  /** Exchange the refresh token for a new pair. */
  exchange: (refreshToken: string) => Promise<{ access: string; refresh?: string }>
  /** Persist the pair everywhere the app reads it from. */
  save: (access: string, refresh?: string) => void
}

/**
 * Resolves to a usable access token. `staleToken` is the token that was just
 * rejected; if storage already holds a newer one, that is reused.
 */
export type Refresher = (staleToken?: string) => Promise<string>

/** 4xx (bar rate limiting) is a verdict; anything else may succeed later. */
function isRejection(err: unknown): boolean {
  if (!axios.isAxiosError(err)) return false
  const status = err.response?.status
  return status !== undefined && status >= 400 && status < 500 && status !== 429
}

export function createRefresher(options: RefresherOptions): Refresher {
  let inFlight: Promise<string> | null = null

  return (staleToken) => {
    inFlight ??= (async () => {
      const current = options.getAccessToken()
      if (current && current !== staleToken && !isTokenExpired(current)) {
        return current // somebody refreshed while this request was on its way
      }
      const refreshToken = options.getRefreshToken()
      if (!refreshToken) throw new SessionEndedError()
      try {
        const next = await options.exchange(refreshToken)
        options.save(next.access, next.refresh)
        return next.access
      } catch (err) {
        if (isRejection(err)) throw new SessionEndedError()
        throw err
      }
    })().finally(() => {
      inFlight = null
    })
    return inFlight
  }
}

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean }

/**
 * On a 401, refresh once and replay the request. A second 401 arrives with a
 * brand-new token, so it is about the request itself (e.g. a wrong current
 * password) and is handed to the caller — it must not sign the user out.
 */
export function attachSessionRefresh(
  client: AxiosInstance,
  { refresh, onSessionEnded }: { refresh: Refresher; onSessionEnded: () => void },
) {
  client.interceptors.response.use(
    (res) => res,
    async (error: AxiosError) => {
      const request = error.config as RetriableConfig | undefined
      if (error.response?.status !== 401 || !request || request._retried) {
        return Promise.reject(error)
      }
      request._retried = true

      const headers = AxiosHeaders.from(request.headers)
      const sent = String(headers.get('Authorization') ?? '').replace(/^Bearer /, '')
      try {
        const token = await refresh(sent || undefined)
        headers.set('Authorization', `Bearer ${token}`)
        request.headers = headers
      } catch (err) {
        if (err instanceof SessionEndedError) onSessionEnded()
        return Promise.reject(error)
      }
      return client(request)
    },
  )
}
