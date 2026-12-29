import axios, { type AxiosInstance } from 'axios'

import { env } from '@/config/env'
import { unwrap, type ApiEnvelope } from '@/lib/api-envelope'
import { attachSessionRefresh, createRefresher } from '@/lib/session-refresh'
import { useSession } from '@/store/session.store'

/** Phones on venue Wi-Fi stall often; fail in time to offer a retry. */
const TIMEOUT_MS = 15_000
const options = { baseURL: env.apiBaseUrl, timeout: TIMEOUT_MS }

/**
 * Two instances, as on the web:
 *  - `publicAPI`     sign-in, refresh and everything guests use. Never carries a
 *                    token and never triggers a refresh.
 *  - `authorizedAPI` everything a signed-in waiter uses. Attaches the token and
 *                    refreshes it once, for all waiting requests, on a 401.
 */
export const publicAPI: AxiosInstance = axios.create(options)
export const authorizedAPI: AxiosInstance = axios.create(options)

export const getAccessToken = () => useSession.getState().accessToken ?? undefined

/** The server ended the session: forget it and ask for a new sign-in. */
export const endExpiredSession = () => useSession.getState().clear({ expired: true })

export const refreshSession = createRefresher({
  getAccessToken,
  getRefreshToken: () => useSession.getState().refreshToken ?? undefined,
  exchange: async (refresh_token) => {
    const res = await publicAPI.post<ApiEnvelope<{ access_token: string; refresh_token?: string }>>(
      '/auth/refresh',
      { refresh_token },
    )
    const next = unwrap(res.data)
    return { access: next.access_token, refresh: next.refresh_token }
  },
  save: (access, refresh) => useSession.getState().setTokens(access, refresh),
})

authorizedAPI.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) config.headers.set('Authorization', `Bearer ${token}`)
  return config
})

attachSessionRefresh(authorizedAPI, {
  refresh: refreshSession,
  onSessionEnded: endExpiredSession,
})
