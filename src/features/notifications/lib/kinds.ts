import {
  Bell,
  CalendarClock,
  ChefHat,
  CircleCheck,
  CircleX,
  ConciergeBell,
  CookingPot,
  CreditCard,
  HandPlatter,
  Martini,
  TriangleAlert,
  Wallet,
  type LucideIcon,
} from 'lucide-react-native'

interface KindLook {
  icon: LucideIcon
  /** Classes of the tile and of the icon in it. */
  tile: string
  glyph: string
}

const look = (icon: LucideIcon, tile: string, glyph: string): KindLook => ({ icon, tile, glyph })
const problem = look(TriangleAlert, 'bg-warning/10', 'text-warning')

const LOOKS: Record<string, KindLook> = {
  ticket_assigned: look(HandPlatter, 'bg-primary/10', 'text-primary'),
  waiter_call: look(ConciergeBell, 'bg-champagne', 'text-champagne-foreground'),
  ticket_new: look(ChefHat, 'bg-info/10', 'text-info'),
  ticket_new_bar: look(Martini, 'bg-info/10', 'text-info'),
  ticket_preparing: look(CookingPot, 'bg-muted', 'text-muted-foreground'),
  ticket_ready: look(CircleCheck, 'bg-success/10', 'text-success'),
  ticket_cancelled: look(CircleX, 'bg-destructive/10', 'text-destructive'),
  ticket_unstaffed: problem,
  ticket_waiting: problem,
  waiter_call_waiting: problem,
  payment_due: look(Wallet, 'bg-warning/10', 'text-warning'),
  shift_change: look(CalendarClock, 'bg-primary/10', 'text-primary'),
}
const BILLING = look(CreditCard, 'bg-primary/10', 'text-primary')
const OTHER = look(Bell, 'bg-muted', 'text-muted-foreground')

export function lookOf(kind = ''): KindLook {
  return LOOKS[kind] ?? (kind.startsWith('subscription') ? BILLING : OTHER)
}
