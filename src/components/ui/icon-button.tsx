import type { LucideIcon } from 'lucide-react-native'
import { View } from 'react-native'

import { PressableScale, type PressableScaleProps } from '@/components/motion/pressable-scale'
import { cn } from '@/lib/cn'

import { Icon } from './icon'
import { Text } from './text'

export interface IconButtonProps extends Omit<PressableScaleProps, 'children'> {
  icon: LucideIcon
  /** Read aloud by screen readers. */
  label: string
  /** A number on the corner; 0 hides it. */
  count?: number
  iconClassName?: string
}

export function IconButton({
  icon,
  label,
  count = 0,
  className,
  iconClassName,
  ...props
}: IconButtonProps) {
  return (
    <PressableScale
      accessibilityLabel={count > 0 ? `${label}, ${count} new` : label}
      className={cn(
        'h-11 w-11 items-center justify-center rounded-full border border-border bg-card',
        className,
      )}
      {...props}
    >
      <Icon as={icon} size={20} className={iconClassName} />
      {count > 0 && (
        <View className="absolute -right-1 -top-1 h-5 min-w-5 items-center justify-center rounded-full border-2 border-background bg-destructive px-1">
          <Text className="font-bold text-[10px] leading-[14px] text-destructive-foreground">
            {count > 9 ? '9+' : count}
          </Text>
        </View>
      )}
    </PressableScale>
  )
}
