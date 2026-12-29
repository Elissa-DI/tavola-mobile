import {
  Check,
  ChefHat,
  Clock,
  PackageCheck,
  Smartphone,
  type LucideIcon,
} from 'lucide-react-native'
import { View } from 'react-native'

import { PressableScale } from '@/components/motion/pressable-scale'
import { Badge, Icon, Text } from '@/components/ui'
import { Elapsed } from '@/features/calls'
import { cn } from '@/lib/cn'
import { formatCents, formatClock, orderCode } from '@/lib/format'

import type { Order, Ticket } from '../../interfaces'
import { placeOf } from '../../lib/place'
import { endedAt, orderLook, type Phase } from '../../lib/status'

/** Minutes an order may take before it counts as late, when no dish says. */
const DEFAULT_PREP = 15

const STEP: Record<
  'queued' | 'preparing' | 'ready' | 'done',
  [LucideIcon, string, string, string]
> = {
  queued: [Clock, 'text-info', 'w-1/6 bg-info', 'Waiting'],
  preparing: [ChefHat, 'text-warning', 'w-1/2 bg-warning', 'Preparing'],
  ready: [PackageCheck, 'text-success', 'w-5/6 bg-success', 'Ready'],
  done: [Check, 'text-muted-foreground', 'w-full bg-muted-foreground/50', 'Served'],
}

/** How far one station is with its part. */
function StationProgress({ name, ticket }: { name: string; ticket?: Ticket }) {
  const status = ticket?.status
  const step = status === 'queued' || status === 'preparing' || status === 'ready' ? status : 'done'
  const [icon, tint, bar, word] = STEP[step]
  return (
    <View className="min-w-32 flex-1 gap-1.5" accessible accessibilityLabel={`${name}: ${word}`}>
      <View className="h-1.5 overflow-hidden rounded-full bg-muted">
        <View className={cn('h-1.5 rounded-full', bar)} />
      </View>
      <View className="flex-row items-center gap-1.5">
        <Icon as={icon} size={14} className={tint} />
        <Text variant="caption" numberOfLines={1} className="flex-1">
          {name}, <Text className={cn('font-semibold text-xs', tint)}>{word.toLowerCase()}</Text>
        </Text>
      </View>
    </View>
  )
}

export function OrderCard({
  order,
  live,
  phase,
  onPress,
}: {
  order: Order
  /** Its tickets that have not reached the guest. */
  live: Ticket[]
  phase: Phase
  onPress: () => void
}) {
  const look = orderLook(order)
  const limit = Math.max(DEFAULT_PREP, ...live.map((t) => t.est_prep_minutes))
  const names = [
    ...new Set([
      ...(order.station_names ?? []),
      ...live.map((t) => t.station_name || 'Finding a station'),
    ]),
  ]
  const by = order.source === 'guest' ? 'Ordered by the guest' : order.created_by_name

  return (
    <PressableScale
      scaleTo={0.985}
      onPress={onPress}
      accessibilityLabel={`${placeOf(order)}, ${look.label}, order ${orderCode(order.id)}`}
      className={cn(
        'mb-3 gap-4 rounded-4xl border bg-card p-5',
        phase === 'ready' ? 'border-success/50' : 'border-border',
      )}
    >
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1 gap-0.5">
          <Text variant="title" numberOfLines={2}>
            {placeOf(order)}
          </Text>
          <View className="flex-row items-center gap-1.5">
            {order.source === 'guest' && (
              <Icon as={Smartphone} size={13} className="text-muted-foreground" />
            )}
            <Text variant="caption" tone="muted" numberOfLines={1} className="flex-1">
              {[orderCode(order.id), order.table_label && order.guest_name, by]
                .filter(Boolean)
                .join(' · ')}
            </Text>
          </View>
        </View>
        <Badge label={look.label} icon={look.icon} tone={look.tone} />
      </View>

      {phase !== 'done' && names.length > 0 && (
        <View className="flex-row flex-wrap gap-x-4 gap-y-3">
          {names.map((name) => (
            <StationProgress
              key={name}
              name={name}
              ticket={live.find((t) => (t.station_name || 'Finding a station') === name)}
            />
          ))}
        </View>
      )}

      <View className="flex-row items-center justify-between">
        {phase === 'done' ? (
          <Text variant="label" tone="muted" className="font-sans">
            {look.label} at {formatClock(endedAt(order))}
          </Text>
        ) : (
          <Elapsed since={order.placed_at} limit={limit} />
        )}
        <Text className="font-semibold">{formatCents(order.subtotal_cents, order.currency)}</Text>
      </View>
    </PressableScale>
  )
}
