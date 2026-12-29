import { Pressable, View } from 'react-native'

import { cn } from '@/lib/cn'
import { haptics } from '@/lib/haptics'
import { softShadow } from '@/lib/shadow'

import { Text } from './text'

/** Switches between two to four views of the same screen. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: { value: T; label: string; count?: number }[]
  value: T
  onChange: (value: T) => void
  className?: string
}) {
  return (
    <View
      accessibilityRole="tablist"
      className={cn('flex-row rounded-2xl bg-muted p-1', className)}
    >
      {options.map((option) => {
        const selected = option.value === value
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => {
              haptics.select()
              onChange(option.value)
            }}
            className={cn(
              'h-11 flex-1 items-center justify-center rounded-xl',
              selected && 'bg-card',
            )}
            style={selected && softShadow}
          >
            <Text
              numberOfLines={1}
              className={cn(
                'font-medium text-sm',
                selected ? 'text-foreground' : 'text-muted-foreground',
              )}
            >
              {option.label}
              {option.count ? `  ${option.count}` : ''}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}
