import type { LucideIcon } from 'lucide-react-native'
import { CloudOff } from 'lucide-react-native'
import { View } from 'react-native'

import { Button, Icon, Text } from '@/components/ui'
import { cn } from '@/lib/cn'
import { getApiErrorMessage } from '@/lib/api-error'

export interface StateViewProps {
  icon: LucideIcon
  title: string
  message?: string
  action?: { label: string; onPress: () => void; icon?: LucideIcon }
  className?: string
}

/** What a list shows when there is nothing in it. */
export function EmptyState({ icon, title, message, action, className }: StateViewProps) {
  return (
    <View className={cn('items-center gap-3 px-6 py-12', className)}>
      <View className="h-20 w-20 items-center justify-center rounded-full bg-champagne">
        <Icon as={icon} size={32} className="text-champagne-foreground" />
      </View>
      <Text variant="title" className="text-center">
        {title}
      </Text>
      {message && (
        <Text tone="muted" className="max-w-xs text-center">
          {message}
        </Text>
      )}
      {action && <Button {...action} size="md" className="mt-2" />}
    </View>
  )
}

/** What a screen shows when loading failed. */
export function ErrorState({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <EmptyState
      icon={CloudOff}
      title="That did not load"
      message={getApiErrorMessage(error, 'Check your connection and try again.')}
      action={{ label: 'Try again', onPress: onRetry }}
    />
  )
}
