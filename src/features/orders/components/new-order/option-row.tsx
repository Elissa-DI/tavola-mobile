import { Check } from 'lucide-react-native'
import { View } from 'react-native'

import { PressableScale } from '@/components/motion/pressable-scale'
import { Icon, Text } from '@/components/ui'
import { cn } from '@/lib/cn'

export function OptionRow({
  on,
  single,
  name,
  price,
  onSelect,
}: {
  on: boolean
  /** One of a group (round mark) or any number (square mark). */
  single: boolean
  name: string
  price: string
  onSelect: () => void
}) {
  return (
    <PressableScale
      scaleTo={0.985}
      onPress={onSelect}
      accessibilityRole={single ? 'radio' : 'checkbox'}
      aria-checked={on}
      accessibilityLabel={`${name}, ${price}`}
      className={cn(
        'min-h-14 flex-row items-center gap-3 rounded-2xl border px-4 py-2',
        on ? 'border-primary bg-primary/10' : 'border-border bg-card',
      )}
    >
      <View
        className={cn(
          'h-6 w-6 items-center justify-center border-2',
          single ? 'rounded-full' : 'rounded-lg',
          on ? 'border-primary bg-primary' : 'border-muted-foreground/40',
        )}
      >
        {on && <Icon as={Check} size={14} strokeWidth={3} className="text-primary-foreground" />}
      </View>
      <Text className="flex-1 font-medium">{name}</Text>
      <Text variant="label" tone="muted">
        {price}
      </Text>
    </PressableScale>
  )
}
