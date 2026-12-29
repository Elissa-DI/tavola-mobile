import { Ban, Check, Hourglass, UserRoundCheck, Zap } from 'lucide-react-native'
import { View } from 'react-native'

import { Badge, Button, Chip, Icon, Text } from '@/components/ui'
import { formatClock } from '@/lib/format'
import { useCan } from '@/store/session.store'

import { useSetServeTiming } from '../../hooks/use-order-actions'
import { usePrepare } from '../../hooks/use-prepare'
import { useCanServe, useServe } from '../../hooks/use-serve'
import { useBoard, useCanPrepare } from '../../hooks/use-station-work'
import type { Order, Ticket } from '../../interfaces'
import { awaitsPayment, isHeld, isUndelivered, TICKET_STATUS } from '../../lib/status'
import { ItemLine } from '../item-line'
import { PrepareButton } from '../prepare-button'

/** Where this part is now, in one sentence. */
function newsOf(ticket: Ticket): string {
  const who = ticket.assigned_waiter_name
  switch (ticket.status) {
    case 'queued':
      return `Sent at ${formatClock(ticket.queued_at)}`
    case 'preparing':
      return `Started at ${formatClock(ticket.preparing_at)}`
    case 'ready':
      if (isHeld(ticket)) return 'Ready. Goes out with the rest of the order'
      return who
        ? `Ready since ${formatClock(ticket.ready_at)}, ${who} is bringing it`
        : `Ready since ${formatClock(ticket.ready_at)}. Waiting for somebody on shift`
    case 'served':
      return ticket.auto_served
        ? `Closed automatically at ${formatClock(ticket.served_at)}`
        : `Served at ${formatClock(ticket.served_at)}${who ? ` by ${who}` : ''}`
    default:
      return `Cancelled at ${formatClock(ticket.cancelled_at)}`
  }
}

/** One station's part of the order. */
export function TicketCard({ ticket, order }: { ticket: Ticket; order: Order }) {
  const canUpdate = useCan('orders.update')
  const canServe = useCanServe()
  const serve = useServe()
  const setTiming = useSetServeTiming()
  const prepare = usePrepare()
  const canPrepare = useCanPrepare()(ticket)
  const canCancel = useCan('orders.cancel')
  const manages = useCan('stations.manage')
  const stations = useBoard().data?.stations ?? []

  const look = TICKET_STATUS[ticket.status]
  const mixed = (order.tickets ?? []).length > 1
  // Only bar tickets can wait for the food, and only until a waiter has them.
  const canTime =
    canUpdate &&
    canServe &&
    mixed &&
    ticket.station_kind === 'bar' &&
    isUndelivered(ticket) &&
    !ticket.assigned_waiter_id
  // Without a station nobody sees it: a manager picks one.
  const canRoute = manages && !ticket.station_id && isUndelivered(ticket)
  const paidOrLater = !awaitsPayment(order)
  const waits = ticket.serve_timing === 'with_order'

  return (
    <View className="gap-4 rounded-4xl border border-border bg-card p-5">
      <View className="flex-row items-start justify-between gap-3">
        <Text className="flex-1 font-display text-xl leading-7">
          {ticket.station_name || 'No station yet'}
        </Text>
        <Badge label={look.label} icon={look.icon} tone={look.tone} />
      </View>

      <View className="gap-3">
        {(ticket.items ?? []).map((item) => (
          <ItemLine
            key={item.id}
            item={item}
            currency={order.currency}
            struck={ticket.status === 'cancelled'}
          />
        ))}
      </View>

      <View className="flex-row items-center gap-2 border-t border-border pt-4">
        <Icon
          as={ticket.assigned_waiter_id ? UserRoundCheck : isHeld(ticket) ? Hourglass : look.icon}
          size={16}
          className="text-muted-foreground"
        />
        <Text variant="label" tone="muted" className="flex-1 font-sans">
          {newsOf(ticket)}
        </Text>
      </View>

      {canRoute && (
        <View className="gap-2">
          <Text variant="label">Who prepares this?</Text>
          <View className="flex-row flex-wrap gap-2">
            {stations.map((station) => (
              <Chip
                key={station.id}
                label={station.name}
                onPress={() => prepare.sendTo(ticket, station)}
              />
            ))}
          </View>
        </View>
      )}
      {canPrepare && canUpdate && paidOrLater && !canRoute && <PrepareButton ticket={ticket} />}
      {canTime && (
        <Button
          size="md"
          variant={waits ? 'champagne' : 'ghost'}
          label={waits ? 'Serve the drinks now' : 'Hold for the food'}
          icon={waits ? Zap : Hourglass}
          loading={setTiming.isPending}
          onPress={() =>
            setTiming.mutate({ id: ticket.id, timing: waits ? 'immediate' : 'with_order' })
          }
        />
      )}
      {canServe && ticket.status === 'ready' && !isHeld(ticket) && (
        <Button
          label="Served"
          icon={Check}
          loading={serve.isPending}
          onPress={() => serve.mutate([ticket])}
        />
      )}
      {canCancel && mixed && isUndelivered(ticket) && order.status !== 'completed' && (
        <Button
          size="sm"
          variant="ghost"
          label="Cancel this part"
          icon={Ban}
          disabled={prepare.pendingId === ticket.id}
          onPress={() => void prepare.cancel(ticket)}
        />
      )}
    </View>
  )
}
