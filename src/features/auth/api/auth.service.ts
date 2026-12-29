import { authorizedAPI, publicAPI } from '@/config/axios.config'
import { unwrap, type ApiEnvelope } from '@/lib/api-envelope'

import type {
  AuthResult,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  MFAVerifyRequest,
  Principal,
} from '../interfaces'
import { getDeviceFingerprint } from '../lib/device-fingerprint'

/** Every sign-in call, the same as in the web app. */
export const authService = {
  async login(body: LoginRequest): Promise<AuthResult> {
    const res = await publicAPI.post<ApiEnvelope<AuthResult>>('/auth/login', body, {
      headers: { 'X-Device-Fingerprint': getDeviceFingerprint() },
    })
    return unwrap(res.data)
  },

  async mfaVerify(body: MFAVerifyRequest): Promise<AuthResult> {
    const res = await publicAPI.post<ApiEnvelope<AuthResult>>('/auth/mfa/verify', body)
    return unwrap(res.data)
  },

  async logout(): Promise<void> {
    await authorizedAPI.post('/auth/logout')
  },

  /** Takes a token during sign-in, when the session is not saved yet. */
  async me(token?: string): Promise<Principal> {
    const res = await authorizedAPI.get<ApiEnvelope<Principal>>('/auth/me', {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
    return unwrap(res.data)
  },

  async forgotPassword(body: ForgotPasswordRequest): Promise<void> {
    await publicAPI.post('/auth/forgot-password', body)
  },

  async changePassword(body: ChangePasswordRequest): Promise<void> {
    await authorizedAPI.post('/auth/change-password', body)
  },
}
