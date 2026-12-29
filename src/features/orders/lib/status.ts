import type { LucideIcon } from 'lucide-react-native'
import {
  Ban,
  CheckCheck,
  ChefHat,
  CircleDot,
  Clock,
  Flame,
  PackageCheck,
  Utensils,
  UtensilsCrossed,
  Wallet,
  Zap,
} from 'lucide-react-native'

import type { Tone } from '@/components/ui'

import type { Order, OrderStatus, ServeTiming, Ticket, TicketStatus } from '../interfaces'

interface Look {
  label: string
  icon: LucideIcon
  tone: Tone
}

/** The same words as on the web. */
const ORDER_STATUS: Record<OrderStatus, Look> = {
  open: { label: 'New', icon: CircleDot, tone: 'info' },
  in_progress: { label: 'Preparing', icon: Flame, tone: 'warning' },
  ready: { label: 'Ready', icon: PackageCheck, tone: 'success' },
  served: { label: 'Served', icon: Utensils, tone: 'primary' },
  completed: { label: 'Completed', icon: CheckCheck, tone: 'neutral' },
  cancelled: { label: 'Cancelled', icon: Ban, tone: 'destructive' },
}

/** Placed, but the stations get it only once it is paid. */
export const awaitsPayment = (o: Order) =>
  !!o.pay_first && !o.released_at && o.status !== 'cancelled' && o.status !== 'completed'

export const orderLook = (o: Order): Look =>
  awaitsPayment(o)
    ? { label: 'Waiting for payment', icon: Wallet, tone: 'warning' }
    : ORDER_STATUS[o.status]

export const TICKET_STATUS: Record<TicketStatus, Look> = {
  queued: { label: 'New', icon: Clock, tone: 'info' },
  preparing: { label: 'Preparing', icon: ChefHat, tone: 'warning' },
  ready: { label: 'Ready', icon: PackageCheck, tone: 'success' },
  served: { label: 'Served', icon: Utensils, tone: 'primary' },
  cancelled: { label: 'Cancelled', icon: Ban, tone: 'destructive' },
}

export const DRINKS_OPTIONS: { value: ServeTiming; label: string; icon: LucideIcon }[] = [
  { value: 'immediate', label: 'As soon as ready', icon: Zap },
  { value: 'with_order', label: 'With the food', icon: UtensilsCrossed },
]

/** Asked with each order where guests decide when they pay. */
export const PAY_OPTIONS: { first: boolean; label: string; icon: LucideIcon }[] = [
  { first: false, label: 'Later', icon: Utensils },
  { first: true, label: 'Now, then we prepare it', icon: Wallet },
]

export const isUndelivered = (t: Ticket) => t.status !== 'served' && t.status !== 'cancelled'

/** Ready, but kept back until the rest of the order is. */
export const isHeld = (t: Ticket) =>
  t.status === 'ready' && t.serve_timing === 'with_order' && !t.assigned_waiter_id

export type Phase = 'active' | 'ready' | 'done'

/**
 * Where an order belongs on the list. A paid order can still have a dish on
 * its way, so what is left to deliver decides before the status does.
 */
export function phaseOf(order: Order, live: Ticket[]): Phase {
  if (order.status === 'cancelled') return 'done'
  if (live.length > 0) return live.every((t) => t.status === 'ready') ? 'ready' : 'active'
  if (order.status === 'served' || order.status === 'completed') return 'done'
  return order.status === 'ready' ? 'ready' : 'active'
}

/** When an order came to its end. */
export const endedAt = (o: Order) => o.cancelled_at ?? o.completed_at ?? o.served_at ?? o.placed_at
