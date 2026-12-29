import { View } from 'react-native'
import { FadeIn } from 'react-native-reanimated'

import { AnimatedView } from '@/components/motion/animated'
import { Icon, Text } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatCents } from '@/lib/format'

import type { TrackedItem, TrackedPart } from '../interfaces'
import { TRACK_META, TRACK_STEPS } from '../lib/tracking'

function Steps({ part }: { part: TrackedPart }) {
  const reached = TRACK_STEPS.indexOf(part.status)
  return (
    <View aria-hidden className="flex-row items-center">
      {TRACK_STEPS.map((step, i) => {
        const now = i === reached
        const done = i <= reached
        return (
          <View key={step} className={cn('flex-row items-center', i > 0 && 'flex-1')}>
            {i > 0 && <View className={cn('h-0.5 flex-1', done ? 'bg-primary' : 'bg-border')} />}
            <View
              className={cn(
                'items-center justify-center rounded-full',
                now ? 'h-11 w-11 bg-primary' : 'h-8 w-8',
                !now && (done ? 'bg-primary/15' : 'bg-muted'),
              )}
            >
              <Icon
                as={TRACK_META[step].icon}
                size={now ? 22 : 15}
                className={
                  now
                    ? 'text-primary-foreground'
                    : done
                      ? 'text-primary'
                      : 'text-muted-foreground/60'
                }
              />
            </View>
          </View>
        )
      })}
    </View>
  )
}

function Item({ item, currency, off }: { item: TrackedItem; currency: string; off: boolean }) {
  const extras = [item.variant_name, ...(item.modifiers ?? [])].filter(Boolean).join(', ')
  return (
    <View className={cn('flex-row gap-3', off && 'opacity-50')}>
      <Text className="min-w-6 font-semibold text-primary">{item.quantity}</Text>
      <View className="flex-1">
        <Text className={cn('font-medium', off && 'line-through')}>{item.name}</Text>
        {!!extras && (
          <Text variant="label" tone="muted" className="font-sans">
            {extras}
          </Text>
        )}
        {!!item.notes && (
          <Text variant="label" tone="muted" className="font-sans">
            {`"${item.notes}"`}
          </Text>
        )}
      </View>
      <Text className={cn(off && 'line-through')}>
        {formatCents(item.line_total_cents, currency)}
      </Text>
    </View>
  )
}

/** Food or drinks: how far it is and what is in it. */
export function PartCard({
  part,
  currency,
  color,
}: {
  part: TrackedPart
  currency: string
  /** The same as its line around the plate. */
  color: string
}) {
  const off = part.status === 'cancelled'
  return (
    <View className="gap-5 border-b border-dashed border-border py-6">
      <View className="flex-row items-center gap-3">
        <View className="h-3 w-3 rounded-full" style={{ backgroundColor: color }} />
        <Text variant="title" className="flex-1">
          {part.name}
        </Text>
        <AnimatedView key={part.status} entering={FadeIn.duration(500)}>
          <Text
            accessibilityLiveRegion="polite"
            className={cn('font-semibold', off ? 'text-muted-foreground' : 'text-primary')}
          >
            {TRACK_META[part.status].label}
          </Text>
        </AnimatedView>
      </View>
      {!off && <Steps part={part} />}
      <View className="gap-3">
        {part.items.map((item, i) => (
          <Item key={i} item={item} currency={currency} off={off} />
        ))}
      </View>
    </View>
  )
}
