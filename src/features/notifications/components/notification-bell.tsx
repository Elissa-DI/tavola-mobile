import { useRouter } from 'expo-router'
import { Bell } from 'lucide-react-native'

import { IconButton } from '@/components/ui'

import { useUnreadCount } from '../hooks/use-notifications'

/** Opens the inbox. Goes in the header of every staff screen. */
export function NotificationBell() {
  const router = useRouter()
  return (
    <IconButton
      icon={Bell}
      label="Notifications"
      count={useUnreadCount()}
      onPress={() => router.push('/notifications')}
    />
  )
}
