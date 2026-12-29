import { useRouter } from 'expo-router'
import { ChevronRight, RotateCcw } from 'lucide-react-native'
import { View } from 'react-native'

import { PressableScale } from '@/components/motion/pressable-scale'
import { Button, Icon, Skeleton, Text } from '@/components/ui'
import { formatCents, formatClock } from '@/lib/format'

import type { TrackedOrder } from '../interfaces'
import { cartCents, cartCount } from '../lib/cart-lines'
import { headline } from '../lib/tracking'
import type { MyOrder } from '../store/orders.store'
import { MiniPlate } from './mini-plate'

function when(at: number) {
  const time = formatClock(new Date(at).toISOString())
  const sameDay = new Date(at).toDateString() === new Date().toDateString()
  if (sameDay) return `Today, ${time}`
  const day = new Date(at).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' })
  return `${day}, ${time}`
}

const summary = (order: MyOrder) =>
  order.lines.map((l) => (l.quantity > 1 ? `${l.quantity} ${l.name}` : l.name)).join(', ')

/** An order this phone placed. Tapping it opens the live view. */
export function OrderStub({
  order,
  live,
  failed,
  again,
}: {
  order: MyOrder
  live?: TrackedOrder
  failed: boolean
  again: { busy: boolean; disabled: boolean; onPress: () => void }
}) {
  const router = useRouter()
  const count = cartCount(order.lines)
  const status = live ? headline(live).title : failed ? 'State unknown right now' : ''
  const total = live
    ? formatCents(live.subtotal_cents, live.currency)
    : formatCents(cartCents(order.lines), order.lines[0]?.currency)

  return (
    <View className="mb-4 overflow-hidden rounded-4xl border border-border bg-card">
      <PressableScale
        scaleTo={0.985}
        accessibilityLabel={`Order ${order.code}, ${status}, ${total}. Open`}
        onPress={() =>
          router.push({
            pathname: '/track/[slug]/[token]',
            params: { slug: order.slug, token: order.token },
          })
        }
        className="flex-row items-center gap-4 p-4"
      >
        {live ? (
          <MiniPlate order={live} />
        ) : (
          <Skeleton className="h-[72px] w-[72px] rounded-full" />
        )}
        <View className="flex-1 gap-0.5">
          {status ? (
            <Text className="font-display text-xl leading-7">{status}</Text>
          ) : (
            <Skeleton className="my-1 h-5 w-32" />
          )}
          <Text variant="label" tone="muted" numberOfLines={2} className="font-sans">
            {summary(order)}
          </Text>
        </View>
        <Icon as={ChevronRight} size={20} className="text-muted-foreground" />
      </PressableScale>
      <View className="flex-row items-center justify-between gap-3 border-t border-dashed border-border py-2 pl-5 pr-2">
        <View className="flex-1">
          <Text variant="label">{total}</Text>
          <Text variant="caption" tone="muted" numberOfLines={1}>
            {`${when(order.at)}  ·  ${count === 1 ? '1 dish' : `${count} dishes`}`}
          </Text>
        </View>
        <Button
          label="Order again"
          icon={RotateCcw}
          size="sm"
          variant="ghost"
          loading={again.busy}
          disabled={again.disabled}
          onPress={again.onPress}
        />
      </View>
    </View>
  )
}
