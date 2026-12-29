import { authorizedAPI } from '@/config/axios.config'
import type { AccountProfile, UpdateProfileRequest } from '@/features/auth/interfaces'
import { unwrap, type ApiEnvelope } from '@/lib/api-envelope'

export const profileService = {
  async get(): Promise<AccountProfile> {
    const res = await authorizedAPI.get<ApiEnvelope<AccountProfile>>('/account/profile')
    return unwrap(res.data)
  },

  async update(body: UpdateProfileRequest): Promise<AccountProfile> {
    const res = await authorizedAPI.patch<ApiEnvelope<AccountProfile>>('/account/profile', body)
    return unwrap(res.data)
  },
}
