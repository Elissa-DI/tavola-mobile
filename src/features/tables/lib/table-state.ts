import type { LucideIcon } from 'lucide-react-native'
import {
  Armchair,
  BadgeCheck,
  CalendarClock,
  CircleDollarSign,
  Utensils,
  Wrench,
} from 'lucide-react-native'

import type { Table, TableOrder, TableState } from '../interfaces'

interface StateLook {
  label: string
  icon: LucideIcon
  tile: string
  text: string
  /** The state word and the icon. */
  tint: string
}

/** A free table is open paper, a busy one is filled in: the room reads at a glance. */
export const STATE_LOOK: Record<TableState, StateLook> = {
  available: {
    label: 'Available',
    icon: BadgeCheck,
    tile: 'border-success/40 bg-card',
    text: 'text-foreground',
    tint: 'text-success',
  },
  seated: {
    label: 'Seated',
    icon: Armchair,
    tile: 'border-warning/30 bg-warning/15',
    text: 'text-foreground',
    tint: 'text-warning',
  },
  ordering: {
    label: 'Ordering',
    icon: Utensils,
    tile: 'border-ink bg-ink',
    text: 'text-white',
    tint: 'text-champagne',
  },
  bill_requested: {
    label: 'Bill requested',
    icon: CircleDollarSign,
    tile: 'border-champagne bg-champagne',
    text: 'text-champagne-foreground',
    tint: 'text-champagne-foreground',
  },
  booked: {
    label: 'Booked',
    icon: CalendarClock,
    tile: 'border-info/30 bg-info/10',
    text: 'text-foreground',
    tint: 'text-info',
  },
  out_of_service: {
    label: 'Out of service',
    icon: Wrench,
    tile: 'border-dashed border-muted-foreground/40 bg-muted',
    text: 'text-muted-foreground',
    tint: 'text-muted-foreground',
  },
}

/** The same words as on the orders screens. */
export const ORDER_WORD: Record<TableOrder['status'], string> = {
  open: 'New',
  in_progress: 'Preparing',
  ready: 'Ready',
  served: 'Served',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

export interface Zone {
  name: string
  tables: Table[]
}

/** Grouped by zone, "2" before "10". Tables without a zone come last. */
export function byZone(tables: Table[]): Zone[] {
  const zones = new Map<string, Table[]>()
  for (const table of tables) zones.set(table.zone, [...(zones.get(table.zone) ?? []), table])
  return [...zones]
    .sort(([a], [b]) => (a === '' ? 1 : b === '' ? -1 : a.localeCompare(b)))
    .map(([name, list]) => ({
      name: name || (zones.size > 1 ? 'Other tables' : 'All tables'),
      tables: list.sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true })),
    }))
}
