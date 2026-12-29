import type { LucideIcon } from 'lucide-react-native'
import { View } from 'react-native'

import { Enter } from '@/components/motion/enter'
import { Button, Icon, Text } from '@/components/ui'

import { PlateArt } from './plate-art'

/** What a guest screen shows when there is nothing on it: an empty plate. */
export function EmptyPlate({
  icon,
  title,
  message,
  action,
}: {
  icon: LucideIcon
  title: string
  message: string
  action?: { label: string; icon?: LucideIcon; onPress: () => void }
}) {
  return (
    <Enter className="flex-1 items-center justify-center gap-3 py-8">
      <View className="mb-4 h-56 w-56 items-center justify-center">
        <View className="absolute inset-0">
          <PlateArt size={224} />
        </View>
        <Icon as={icon} size={48} strokeWidth={1.4} className="text-primary" />
      </View>
      <Text variant="title" className="text-center">
        {title}
      </Text>
      <Text tone="muted" className="max-w-xs text-center">
        {message}
      </Text>
      {action && <Button {...action} className="mt-4 self-stretch" />}
    </Enter>
  )
}
