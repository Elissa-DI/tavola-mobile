import { useRouter } from 'expo-router'
import { ChevronRight, Plus } from 'lucide-react-native'
import { View } from 'react-native'

import { PressableScale } from '@/components/motion/pressable-scale'
import { Badge, Button, Icon, Sheet, Text } from '@/components/ui'
import { formatCents, formatClock, orderCode, tableTitle } from '@/lib/format'
import { useCan } from '@/store/session.store'

import type { Table, TableOrder } from '../interfaces'
import { ORDER_WORD } from '../lib/table-state'
import { StatePicker } from './state-picker'

/** One table: what is running on it, and what can be done with it. */
export function TableSheet({
  table,
  orders,
  open,
  onClose,
}: {
  /** Stays set while the sheet slides away. */
  table: Table | null
  orders: TableOrder[]
  open: boolean
  onClose: () => void
}) {
  const router = useRouter()
  const canOrder = useCan('orders.create')
  const canManage = useCan('tables.manage')
  if (!table) return null

  const usable = table.active && table.state !== 'out_of_service'
  const go = (action: () => void) => {
    onClose()
    action()
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={tableTitle(table.label)}
      description={[
        table.zone,
        `${table.seats} seats`,
        table.kind === 'room' && 'Private room',
        table.state === 'booked' &&
          table.held_until &&
          `Held until ${formatClock(table.held_until)}`,
      ]
        .filter(Boolean)
        .join(' · ')}
      footer={
        canOrder && usable ? (
          <Button
            label="New order here"
            icon={Plus}
            onPress={() =>
              go(() => router.navigate({ pathname: '/new-order', params: { table: table.id } }))
            }
          />
        ) : undefined
      }
    >
      <View className="gap-6">
        <View className="gap-3">
          <Text variant="heading">Current orders</Text>
          {orders.length === 0 ? (
            <Text tone="muted">Nothing is running on this table.</Text>
          ) : (
            orders.map((order) => (
              <PressableScale
                key={order.id}
                accessibilityLabel={`Open order ${orderCode(order.id)}`}
                onPress={() =>
                  go(() => router.push({ pathname: '/order/[id]', params: { id: order.id } }))
                }
                className="flex-row items-center gap-3 rounded-3xl border border-border bg-card p-4"
              >
                <View className="flex-1 gap-0.5">
                  <Text className="font-semibold">{order.guest_name || orderCode(order.id)}</Text>
                  <Text variant="label" tone="muted" className="font-sans">
                    {formatClock(order.placed_at)},{' '}
                    {formatCents(order.subtotal_cents, order.currency)}
                  </Text>
                </View>
                <Badge
                  label={ORDER_WORD[order.status]}
                  tone={order.status === 'ready' ? 'success' : 'neutral'}
                />
                <Icon as={ChevronRight} size={18} className="text-muted-foreground" />
              </PressableScale>
            ))
          )}
        </View>
        {canManage && (
          <StatePicker key={table.id} table={table} busy={orders.length > 0} onDone={onClose} />
        )}
      </View>
    </Sheet>
  )
}
