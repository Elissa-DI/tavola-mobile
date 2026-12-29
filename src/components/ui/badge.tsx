import type { LucideIcon } from 'lucide-react-native'
import { View } from 'react-native'

import { cn } from '@/lib/cn'

import { Icon } from './icon'
import { Text } from './text'

const TONES = {
  neutral: ['bg-muted', 'text-muted-foreground'],
  primary: ['bg-primary/10', 'text-primary'],
  champagne: ['bg-champagne', 'text-champagne-foreground'],
  success: ['bg-success/10', 'text-success'],
  warning: ['bg-warning/10', 'text-warning'],
  info: ['bg-info/10', 'text-info'],
  destructive: ['bg-destructive/10', 'text-destructive'],
} as const

export type Tone = keyof typeof TONES

export function Badge({
  label,
  tone = 'neutral',
  icon,
  className,
}: {
  label: string
  tone?: Tone
  icon?: LucideIcon
  className?: string
}) {
  const [box, text] = TONES[tone]
  return (
    <View
      className={cn(
        'flex-row items-center gap-1 self-start rounded-full px-2.5 py-1',
        box,
        className,
      )}
    >
      {icon && <Icon as={icon} size={12} className={text} />}
      <Text className={cn('font-semibold text-xs leading-4', text)}>{label}</Text>
    </View>
  )
}
