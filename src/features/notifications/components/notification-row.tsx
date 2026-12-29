import { memo } from 'react'
import { View } from 'react-native'

import { PressableScale } from '@/components/motion/pressable-scale'
import { Icon, Text } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatClock } from '@/lib/format'
import { softShadow } from '@/lib/shadow'

import type { NotificationItem } from '../interfaces'
import { lookOf } from '../lib/kinds'

/** A line of the inbox. New ones stand out as a card, older ones lie flat. */
export const NotificationRow = memo(function NotificationRow({
  item,
  fresh,
  onOpen,
}: {
  item: NotificationItem
  /** Not seen before this visit. */
  fresh: boolean
  onOpen: (item: NotificationItem) => void
}) {
  const { icon, tile, glyph } = lookOf(item.kind)
  const time = formatClock(item.created_at)
  return (
    <PressableScale
      scaleTo={0.985}
      onPress={() => onOpen(item)}
      accessibilityLabel={`${fresh ? 'New. ' : ''}${item.title}. ${item.body} ${time}`}
      className={cn(
        'mb-2 flex-row gap-4 rounded-3xl border p-4',
        fresh ? 'border-border bg-card' : 'border-transparent',
      )}
      style={fresh && softShadow}
    >
      <View className={cn('h-12 w-12 items-center justify-center rounded-2xl', tile)}>
        <Icon as={icon} size={22} className={glyph} />
      </View>
      <View className="flex-1 gap-0.5">
        <View className="flex-row items-start gap-2">
          <Text className={cn('flex-1', fresh ? 'font-semibold' : 'font-medium')}>
            {item.title}
          </Text>
          <Text variant="caption" tone={fresh ? 'primary' : 'muted'} className="pt-1">
            {time}
          </Text>
        </View>
        <Text variant="label" tone="muted" numberOfLines={3} className="font-sans">
          {item.body}
        </Text>
      </View>
      {fresh && <View className="absolute bottom-5 left-0 top-5 w-1 rounded-full bg-primary" />}
    </PressableScale>
  )
})
