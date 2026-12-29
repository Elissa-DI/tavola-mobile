import {
  Ban,
  ChefHat,
  PackageCheck,
  ReceiptText,
  Utensils,
  type LucideIcon,
} from 'lucide-react-native'
import { View } from 'react-native'

import { Icon, Text } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatClock } from '@/lib/format'

import type { Order } from '../../interfaces'

interface Step {
  label: string
  icon: LucideIcon
  at?: string | null
  done: boolean
}

function stepsOf(order: Order): Step[] {
  const tickets = order.tickets ?? []
  const started = tickets
    .map((t) => t.preparing_at ?? t.ready_at)
    .filter((at) => !!at)
    .sort()[0]
  const steps: Step[] = [
    { label: 'Received', icon: ReceiptText, at: order.placed_at, done: true },
    { label: 'Preparing', icon: ChefHat, at: started, done: !!started },
  ]
  if (order.status === 'cancelled') {
    return [
      ...steps.filter((s) => s.done),
      { label: 'Cancelled', icon: Ban, at: order.cancelled_at, done: true },
    ]
  }
  // A paid order can still have dishes on the way, so the tickets decide.
  const kept = tickets.filter((t) => t.status !== 'cancelled')
  const served = kept.length > 0 && kept.every((t) => t.status === 'served')
  const ready = kept.length > 0 && kept.every((t) => t.status === 'ready' || t.status === 'served')
  return [
    ...steps,
    { label: 'Ready', icon: PackageCheck, at: order.ready_at, done: ready },
    { label: 'Served', icon: Utensils, at: order.served_at, done: served },
  ]
}

/** The way of the whole order, left to right, on the dark panel. */
export function OrderTimeline({ order }: { order: Order }) {
  const steps = stepsOf(order)
  return (
    <View className="flex-row">
      {steps.map((step, i) => {
        const cancelled = step.icon === Ban
        return (
          <View
            key={step.label}
            accessible
            accessibilityLabel={`${step.label}${step.done ? ', done' : ', not yet'}`}
            className="flex-1 items-center gap-2"
          >
            {i > 0 && (
              <View
                className={cn(
                  'absolute right-1/2 top-[21px] h-0.5 w-full',
                  step.done ? 'bg-champagne' : 'bg-white/20',
                )}
              />
            )}
            <View
              className={cn(
                'h-11 w-11 items-center justify-center rounded-full border-2',
                cancelled
                  ? 'border-destructive bg-destructive'
                  : step.done
                    ? 'border-champagne bg-champagne'
                    : 'border-white/25 bg-ink',
              )}
            >
              <Icon
                as={step.icon}
                size={20}
                className={
                  cancelled
                    ? 'text-destructive-foreground'
                    : step.done
                      ? 'text-champagne-foreground'
                      : 'text-white/60'
                }
              />
            </View>
            <View className="items-center">
              <Text
                variant="caption"
                numberOfLines={1}
                className={cn('font-medium', step.done ? 'text-white' : 'text-white/60')}
              >
                {step.label}
              </Text>
              <Text variant="caption" className="text-white/60">
                {step.done ? formatClock(step.at) : ' '}
              </Text>
            </View>
          </View>
        )
      })}
    </View>
  )
}
