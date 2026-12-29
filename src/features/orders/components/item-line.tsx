import { NotebookPen } from 'lucide-react-native'
import { View } from 'react-native'

import { Icon, Text } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatCents } from '@/lib/format'

import type { OrderItem } from '../interfaces'

/** One dish of an order: how many, what, how the guest wants it. */
export function ItemLine({
  item,
  onInk = false,
  currency,
  struck = false,
}: {
  item: OrderItem
  /** On the dark delivery card. */
  onInk?: boolean
  /** Shows the price when given. */
  currency?: string
  struck?: boolean
}) {
  const choices = [item.variant_name, ...(item.modifiers ?? []).map((m) => m.name)]
    .filter(Boolean)
    .join(', ')
  return (
    <View className="flex-row gap-3">
      <Text
        className={cn(
          'min-w-7 font-display-bold text-lg leading-6',
          onInk ? 'text-champagne' : 'text-primary',
        )}
      >
        {item.quantity}×
      </Text>
      <View className="flex-1 gap-0.5">
        <Text className={cn('font-medium', onInk && 'text-white', struck && 'line-through')}>
          {item.name}
        </Text>
        {choices !== '' && (
          <Text
            variant="label"
            className={cn('font-sans', onInk ? 'text-white/70' : 'text-muted-foreground')}
          >
            {choices}
          </Text>
        )}
        {item.notes ? (
          <View className="mt-1 flex-row items-start gap-1.5">
            <Icon
              as={NotebookPen}
              size={14}
              className={cn('mt-0.5', onInk ? 'text-champagne' : 'text-warning')}
            />
            <Text
              variant="label"
              className={cn('flex-1', onInk ? 'text-champagne' : 'text-warning')}
            >
              {item.notes}
            </Text>
          </View>
        ) : null}
      </View>
      {currency && (
        <Text variant="label" tone="muted" className="pt-0.5 font-sans">
          {formatCents(item.line_total_cents, currency)}
        </Text>
      )}
    </View>
  )
}
