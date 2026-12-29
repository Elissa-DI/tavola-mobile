import type { LucideIcon } from 'lucide-react-native'

import { PressableScale } from '@/components/motion/pressable-scale'
import { cn } from '@/lib/cn'

import { Icon } from './icon'
import { Text } from './text'

/** A choice in a row of choices: categories, filters, quick notes. */
export function Chip({
  label,
  selected = false,
  icon,
  onPress,
  className,
}: {
  label: string
  selected?: boolean
  icon?: LucideIcon
  onPress?: () => void
  className?: string
}) {
  const tint = selected ? 'text-primary-foreground' : 'text-foreground'
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      className={cn(
        'h-11 flex-row items-center gap-2 rounded-full border px-4',
        selected ? 'border-primary bg-primary' : 'border-border bg-card',
        className,
      )}
    >
      {icon && <Icon as={icon} size={16} className={tint} />}
      <Text className={cn('font-medium text-sm', tint)}>{label}</Text>
    </PressableScale>
  )
}
