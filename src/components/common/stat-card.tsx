import type { LucideIcon } from 'lucide-react-native'
import { View } from 'react-native'

import { Icon, Skeleton, Text, type Tone } from '@/components/ui'
import { cn } from '@/lib/cn'

const TINT: Partial<Record<Tone, string>> = {
  primary: 'bg-primary/10',
  champagne: 'bg-champagne',
  success: 'bg-success/10',
  warning: 'bg-warning/10',
  info: 'bg-info/10',
  destructive: 'bg-destructive/10',
}
const GLYPH: Partial<Record<Tone, string>> = {
  primary: 'text-primary',
  champagne: 'text-champagne-foreground',
  success: 'text-success',
  warning: 'text-warning',
  info: 'text-info',
  destructive: 'text-destructive',
}

/** The one figure card of the app. */
export function StatCard({
  label,
  value,
  icon,
  tone = 'primary',
  loading,
  className,
}: {
  label: string
  value: string | number
  icon: LucideIcon
  tone?: Tone
  loading?: boolean
  className?: string
}) {
  return (
    <View className={cn('flex-1 gap-3 rounded-3xl border border-border bg-card p-4', className)}>
      <View
        className={cn(
          'h-10 w-10 items-center justify-center rounded-2xl',
          TINT[tone] ?? 'bg-muted',
        )}
      >
        <Icon as={icon} size={20} className={GLYPH[tone] ?? 'text-muted-foreground'} />
      </View>
      <View>
        {loading ? (
          <Skeleton className="h-8 w-12" />
        ) : (
          <Text className="font-display-bold text-2xl leading-8">{value}</Text>
        )}
        <Text variant="caption" tone="muted" numberOfLines={1}>
          {label}
        </Text>
      </View>
    </View>
  )
}
