import type { LucideIcon } from 'lucide-react-native'
import { ChevronRight } from 'lucide-react-native'
import type { ReactNode } from 'react'
import { View } from 'react-native'

import { PressableScale } from '@/components/motion/pressable-scale'
import { Icon, Text } from '@/components/ui'
import { cn } from '@/lib/cn'

/** A line in a settings-style list. */
export function ListRow({
  icon,
  title,
  subtitle,
  onPress,
  trailing,
  destructive,
}: {
  icon: LucideIcon
  title: string
  subtitle?: string
  onPress?: () => void
  /** Replaces the arrow, e.g. with a switch. */
  trailing?: ReactNode
  destructive?: boolean
}) {
  return (
    <PressableScale
      onPress={onPress}
      disabled={!onPress}
      scaleTo={0.985}
      accessibilityLabel={title}
      accessibilityRole={onPress ? 'button' : 'none'}
      className="min-h-16 flex-row items-center gap-4 px-4 py-3"
    >
      <View
        className={cn(
          'h-10 w-10 items-center justify-center rounded-2xl',
          destructive ? 'bg-destructive/10' : 'bg-primary/10',
        )}
      >
        <Icon as={icon} size={18} className={destructive ? 'text-destructive' : 'text-primary'} />
      </View>
      <View className="flex-1">
        <Text className={cn('font-medium', destructive && 'text-destructive')}>{title}</Text>
        {subtitle && (
          <Text variant="caption" tone="muted">
            {subtitle}
          </Text>
        )}
      </View>
      {trailing ??
        (onPress && <Icon as={ChevronRight} size={18} className="text-muted-foreground" />)}
    </PressableScale>
  )
}
