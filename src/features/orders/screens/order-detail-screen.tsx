import { useLocalSearchParams, useRouter } from 'expo-router'
import { Ban, NotebookPen, Plus, Wallet } from 'lucide-react-native'
import { useMemo, useState } from 'react'
import { View } from 'react-native'

import { ErrorState } from '@/components/common'
import { AppHeader, Screen } from '@/components/layout'
import { Enter } from '@/components/motion/enter'
import { Button, Icon, Skeleton, SkeletonList, Text } from '@/components/ui'
import { useRefresh } from '@/features/calls'
import { formatCents, formatClock, orderCode } from '@/lib/format'
import { queryKeys } from '@/lib/query-keys'
import { useCan } from '@/store/session.store'

import { CancelSheet } from '../components/detail/cancel-sheet'
import { OrderTimeline } from '../components/detail/order-timeline'
import { TicketCard } from '../components/detail/ticket-card'
import { useOrder } from '../hooks/use-orders'
import { isToday, placeOf } from '../lib/place'
import { awaitsPayment, orderLook } from '../lib/status'

const TYPE = { dine_in: 'Dine-in', takeaway: 'Takeaway', remote: 'Coming later' } as const

export function OrderDetailScreen() {
  const router = useRouter()
  const { id } = useLocalSearchParams<{ id: string }>()
  const query = useOrder(id)
  const keys = useMemo(() => [queryKeys.orders.detail(id)], [id])
  const { refreshing, onRefresh } = useRefresh(keys)
  const canCancel = useCan('orders.cancel')
  const canCreate = useCan('orders.create')
  const [cancelling, setCancelling] = useState(false)
  const order = query.data

  if (!order) {
    return (
      <Screen header={<AppHeader back title="Order" />}>
        {query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <>
            <Skeleton className="mb-5 h-72 rounded-4xl" />
            <SkeletonList rows={2} className="h-48 rounded-4xl" />
          </>
        )}
      </Screen>
    )
  }

  const cancellable = !['served', 'completed', 'cancelled'].includes(order.status)
  const placed = new Date(order.placed_at)
  const facts = [
    TYPE[order.type],
    isToday(order.placed_at)
      ? formatClock(order.placed_at)
      : `${placed.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}, ${formatClock(order.placed_at)}`,
    order.source === 'guest'
      ? 'Ordered by the guest from the QR menu'
      : order.created_by_name && `Taken by ${order.created_by_name}`,
    order.guest_name && `Guest: ${order.guest_name}`,
    order.guest_phone,
  ].filter(Boolean)

  return (
    <Screen
      refreshing={refreshing}
      onRefresh={onRefresh}
      header={<AppHeader back title={`Order ${orderCode(order.id)}`} />}
      footer={
        canCreate && order.table_id && order.status !== 'cancelled' ? (
          <Button
            label="Order more for this table"
            icon={Plus}
            onPress={() =>
              router.navigate({ pathname: '/new-order', params: { table: order.table_id! } })
            }
          />
        ) : undefined
      }
    >
      <Enter className="gap-6 rounded-4xl bg-ink p-6">
        <View className="gap-2">
          <Text variant="label" className="text-champagne">
            {orderLook(order).label}
          </Text>
          <Text numberOfLines={2} className="font-display-bold text-4xl leading-[46px] text-white">
            {placeOf(order)}
          </Text>
          <Text variant="label" className="font-sans text-white/70">
            {facts.join(' · ')}
          </Text>
        </View>
        <OrderTimeline order={order} />
      </Enter>

      {awaitsPayment(order) && (
        <View className="mt-4 flex-row items-start gap-3 rounded-3xl bg-champagne p-4">
          <Icon as={Wallet} size={18} className="mt-0.5 text-champagne-foreground" />
          <Text className="flex-1 font-medium text-champagne-foreground">
            Waiting for payment. The kitchen and bar get it as soon as a cashier or manager has
            taken it.
          </Text>
        </View>
      )}
      {order.notes ? (
        <View className="mt-4 flex-row items-start gap-3 rounded-3xl bg-champagne p-4">
          <Icon as={NotebookPen} size={18} className="mt-0.5 text-champagne-foreground" />
          <Text className="flex-1 font-medium text-champagne-foreground">{order.notes}</Text>
        </View>
      ) : null}
      {order.cancel_reason ? (
        <View className="mt-4 flex-row items-start gap-3 rounded-3xl bg-destructive/10 p-4">
          <Icon as={Ban} size={18} className="mt-0.5 text-destructive" />
          <Text className="flex-1">Cancelled because: {order.cancel_reason}</Text>
        </View>
      ) : null}

      <View className="mt-4 gap-4">
        {(order.tickets ?? []).map((ticket, i) => (
          <Enter key={ticket.id} index={i + 1}>
            <TicketCard ticket={ticket} order={order} />
          </Enter>
        ))}
      </View>

      <View className="mt-6 flex-row items-baseline justify-between px-1">
        <Text tone="muted">Total</Text>
        <Text className="font-display-bold text-3xl leading-10">
          {formatCents(order.subtotal_cents, order.currency)}
        </Text>
      </View>

      {canCancel && cancellable && (
        <>
          <Button
            label="Cancel order"
            icon={Ban}
            variant="outline"
            className="mt-6"
            onPress={() => setCancelling(true)}
          />
          <CancelSheet order={order} open={cancelling} onClose={() => setCancelling(false)} />
        </>
      )}
    </Screen>
  )
}
