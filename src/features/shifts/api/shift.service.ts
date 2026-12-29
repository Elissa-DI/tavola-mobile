import { authorizedAPI } from '@/config/axios.config'
import { unwrap, type ApiEnvelope } from '@/lib/api-envelope'

import type { PersonShifts } from '../interfaces'

export const shiftService = {
  async mine(): Promise<PersonShifts> {
    return unwrap((await authorizedAPI.get<ApiEnvelope<PersonShifts>>('/me/shifts')).data)
  },
}
