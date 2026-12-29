import { Ban, Plus } from 'lucide-react-native'
import { View } from 'react-native'

import { PressableScale } from '@/components/motion/pressable-scale'
import { Icon, Text } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatCents } from '@/lib/format'

import type { MenuItem } from '../../interfaces'
import { DishPhoto } from './dish-photo'

/** Tap the dish to choose how the guest wants it, tap the plus for one as it is. */
export function DishRow({
  item,
  inDraft,
  busy,
  onOpen,
  onAdd,
}: {
  item: MenuItem
  inDraft: number
  busy: boolean
  onOpen: () => void
  onAdd: () => void
}) {
  const off = !item.available
  return (
    <View
      className={cn(
        'mb-3 flex-row items-center rounded-4xl border bg-card pr-3',
        inDraft > 0 ? 'border-primary' : 'border-border',
        off && 'border-dashed bg-transparent',
      )}
    >
      <PressableScale
        disabled={off || busy}
        scaleTo={0.985}
        onPress={onOpen}
        accessibilityLabel={
          off
            ? `${item.name}, not available now`
            : `${item.name}, ${formatCents(item.price_cents, item.currency)}. Choose options`
        }
        className="flex-1 flex-row items-center gap-4 p-3"
      >
        <DishPhoto src={item.image_url} name={item.name} off={off} className="h-20 w-20" />
        <View className="flex-1 gap-0.5">
          <Text
            numberOfLines={2}
            className={cn('font-display text-lg leading-6', off && 'text-muted-foreground')}
          >
            {item.name}
          </Text>
          {item.description !== '' && !off && (
            <Text variant="label" tone="muted" numberOfLines={1} className="font-sans">
              {item.description}
            </Text>
          )}
          {off ? (
            <View className="flex-row items-center gap-1.5">
              <Icon as={Ban} size={14} className="text-muted-foreground" />
              <Text variant="label" tone="muted">
                Not available now
              </Text>
            </View>
          ) : (
            <Text className="font-semibold text-primary">
              {formatCents(item.price_cents, item.currency)}
            </Text>
          )}
        </View>
      </PressableScale>
      {!off && (
        <PressableScale
          disabled={busy}
          scaleTo={0.88}
          hitSlop={6}
          onPress={onAdd}
          accessibilityLabel={`Add ${item.name}${inDraft > 0 ? `, ${inDraft} in the order` : ''}`}
          className={cn(
            'h-12 w-12 items-center justify-center rounded-full',
            inDraft > 0 ? 'bg-primary' : 'bg-primary/10',
            busy && 'opacity-50',
          )}
        >
          {inDraft > 0 ? (
            <Text className="font-bold text-lg text-primary-foreground">{inDraft}</Text>
          ) : (
            <Icon as={Plus} size={22} className="text-primary" />
          )}
        </PressableScale>
      )}
    </View>
  )
}
