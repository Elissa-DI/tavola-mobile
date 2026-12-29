import { Minus, Plus, Trash2 } from 'lucide-react-native'
import { View } from 'react-native'

import { PressableScale } from '@/components/motion/pressable-scale'
import { cn } from '@/lib/cn'

import { Icon } from './icon'
import { Text } from './text'

/** A quantity. With min 0 the last step down reads as "remove". */
export function Stepper({
  value,
  onChange,
  min = 1,
  max = 20,
  label,
}: {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  /** What is counted, for screen readers. */
  label: string
}) {
  const removes = min === 0 && value === 1
  const button = 'h-11 w-11 items-center justify-center rounded-full bg-card'
  return (
    <View className="flex-row items-center rounded-full bg-muted p-1">
      <PressableScale
        disabled={value <= min}
        onPress={() => onChange(value - 1)}
        accessibilityLabel={removes ? `Remove ${label}` : `One less ${label}`}
        className={cn(button, value <= min && 'opacity-40')}
      >
        <Icon
          as={removes ? Trash2 : Minus}
          size={18}
          className={removes ? 'text-destructive' : undefined}
        />
      </PressableScale>
      <Text accessibilityLiveRegion="polite" className="min-w-10 text-center font-semibold">
        {value}
      </Text>
      <PressableScale
        disabled={value >= max}
        onPress={() => onChange(value + 1)}
        accessibilityLabel={`One more ${label}`}
        className={cn(button, value >= max && 'opacity-40')}
      >
        <Icon as={Plus} size={18} />
      </PressableScale>
    </View>
  )
}
