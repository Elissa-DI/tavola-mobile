import { cva, type VariantProps } from 'class-variance-authority'
import type { LucideIcon } from 'lucide-react-native'
import { ActivityIndicator, View } from 'react-native'

import { PressableScale, type PressableScaleProps } from '@/components/motion/pressable-scale'
import { cn } from '@/lib/cn'

import { Icon } from './icon'
import { Text } from './text'

const box = cva('flex-row items-center justify-center gap-2 rounded-2xl', {
  variants: {
    variant: {
      primary: 'bg-primary',
      champagne: 'bg-champagne',
      secondary: 'bg-secondary',
      outline: 'border border-border bg-card',
      ghost: 'bg-transparent',
      destructive: 'bg-destructive',
    },
    size: { sm: 'h-11 px-4', md: 'h-12 px-5', lg: 'h-14 px-6' },
  },
  defaultVariants: { variant: 'primary', size: 'lg' },
})

const LABEL = {
  primary: 'text-primary-foreground',
  champagne: 'text-champagne-foreground',
  secondary: 'text-secondary-foreground',
  outline: 'text-foreground',
  ghost: 'text-primary',
  destructive: 'text-destructive-foreground',
} as const

export interface ButtonProps
  extends Omit<PressableScaleProps, 'children'>, VariantProps<typeof box> {
  label: string
  icon?: LucideIcon
  /** Shown after the label, e.g. an arrow. */
  trailingIcon?: LucideIcon
  loading?: boolean
}

export function Button({
  label,
  icon,
  trailingIcon,
  loading = false,
  disabled,
  variant,
  size,
  className,
  ...props
}: ButtonProps) {
  const tint = LABEL[variant ?? 'primary']
  const off = disabled || loading
  return (
    <PressableScale
      disabled={off}
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!off, busy: loading }}
      className={cn(box({ variant, size }), disabled && !loading && 'opacity-45', className)}
      {...props}
    >
      {loading ? (
        <View className="h-5 w-5 items-center justify-center">
          <ActivityIndicator size="small" className={tint} />
        </View>
      ) : (
        icon && <Icon as={icon} size={20} className={tint} />
      )}
      <Text numberOfLines={1} className={cn('font-semibold text-base', tint)}>
        {label}
      </Text>
      {trailingIcon && !loading && <Icon as={trailingIcon} size={20} className={tint} />}
    </PressableScale>
  )
}
