import { authorizedAPI } from '@/config/axios.config'
import { unwrap, type ApiEnvelope } from '@/lib/api-envelope'

import type { NotificationItem } from '../interfaces'

export const notificationsService = {
  /** The newest hundred, which is the most the API gives. */
  async list(): Promise<NotificationItem[]> {
    const res = await authorizedAPI.get<ApiEnvelope<NotificationItem[]>>('/me/notifications', {
      params: { limit: 100 },
    })
    return unwrap(res.data)
  },

  /** At most a hundred at a time. Ones that are read already do no harm. */
  async markSeen(ids: string[]): Promise<void> {
    await authorizedAPI.post('/me/notifications/read', { ids })
  },
}
