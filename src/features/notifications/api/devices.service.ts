import { Platform } from 'react-native'

import { authorizedAPI, publicAPI } from '@/config/axios.config'

/** The phones that receive push, see tavola-backend docs/PUSH.md. */
export const devicesService = {
  async addStaff(token: string): Promise<void> {
    await authorizedAPI.post('/me/devices', { token, platform: Platform.OS })
  },

  async removeStaff(token: string): Promise<void> {
    await authorizedAPI.delete('/me/devices', { data: { token } })
  },

  async addGuest(slug: string, orderToken: string, token: string): Promise<void> {
    const order = `/public/venues/${encodeURIComponent(slug)}/orders/${encodeURIComponent(orderToken)}`
    await publicAPI.post(`${order}/devices`, { token, platform: Platform.OS })
  },
}
