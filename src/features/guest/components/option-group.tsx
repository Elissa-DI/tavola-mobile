import { Check } from 'lucide-react-native'
import { View } from 'react-native'

import { PressableScale } from '@/components/motion/pressable-scale'
import { Badge, Icon, Text } from '@/components/ui'
import { cn } from '@/lib/cn'

export interface Option {
  id: string
  name: string
  price: string
}

/** One question about a dish and its answers. Without `onPick` it is only read. */
export function OptionGroup({
  title,
  rule,
  required,
  options,
  picked,
  single,
  full,
  error,
  onPick,
}: {
  title: string
  rule?: string
  required?: boolean
  options: Option[]
  picked: string[]
  single: boolean
  /** No more can be chosen, the rest is dimmed. */
  full?: boolean
  error?: string
  onPick?: (id: string) => void
}) {
  return (
    <View
      accessibilityRole={single && onPick ? 'radiogroup' : undefined}
      accessibilityLabel={title}
      className="gap-3"
    >
      <View className="flex-row items-center justify-between gap-3">
        <View className="flex-1">
          <Text className="font-display text-lg leading-6">{title}</Text>
          {rule && (
            <Text variant="label" tone="muted" className="font-sans">
              {rule}
            </Text>
          )}
        </View>
        {onPick && required && (
          <Badge label="Required" tone={error ? 'destructive' : 'champagne'} />
        )}
      </View>
      <View className="gap-2">
        {options.map((option) => {
          const on = picked.includes(option.id)
          const off = !!full && !on
          return (
            <PressableScale
              key={option.id}
              scaleTo={0.985}
              disabled={!onPick || off}
              onPress={onPick && (() => onPick(option.id))}
              accessibilityRole={onPick ? (single ? 'radio' : 'checkbox') : 'none'}
              accessibilityState={{ checked: on, disabled: off }}
              accessibilityLabel={`${option.name}, ${option.price}`}
              className={cn(
                'min-h-14 flex-row items-center gap-3 rounded-2xl border px-4 py-3',
                on ? 'border-primary bg-primary/10' : 'border-border bg-card',
                off && 'opacity-45',
              )}
            >
              {onPick && (
                <View
                  className={cn(
                    'h-6 w-6 items-center justify-center border-2',
                    single ? 'rounded-full' : 'rounded-lg',
                    on ? 'border-primary bg-primary' : 'border-input',
                  )}
                >
                  {on && (
                    <Icon
                      as={Check}
                      size={14}
                      strokeWidth={3.5}
                      className="text-primary-foreground"
                    />
                  )}
                </View>
              )}
              <Text className="flex-1 font-medium">{option.name}</Text>
              <Text variant="label" tone="muted">
                {option.price}
              </Text>
            </PressableScale>
          )
        })}
      </View>
      {error && (
        <Text variant="label" tone="destructive" accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
    </View>
  )
}
