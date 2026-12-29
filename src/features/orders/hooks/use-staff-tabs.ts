import { ClipboardList, House, LayoutGrid, Plus, UserRound } from 'lucide-react-native'

import type { TabSpec } from '@/components/layout'
import { useMyCalls } from '@/features/calls'
import { useCan } from '@/store/session.store'

import { byOrder } from '../lib/place'
import { useMyTickets } from './use-orders'

/** The bottom tabs of the waiter portal: only what this person may open. */
export function useStaffTabs(): TabSpec[] {
  const deliveries = byOrder(useMyTickets().data ?? []).length
  const calls = useMyCalls().data?.length ?? 0
  const canView = useCan('orders.view')
  const canCreate = useCan('orders.create')
  const canSeeTables = useCan('tables.view')

  const tabs: (TabSpec | false)[] = [
    { name: 'home', label: 'Home', icon: House, count: deliveries + calls },
    canView && { name: 'orders', label: 'Orders', icon: ClipboardList },
    canCreate && { name: 'new-order', label: 'New order', icon: Plus, main: true },
    canSeeTables && { name: 'tables', label: 'Tables', icon: LayoutGrid },
    { name: 'profile', label: 'Profile', icon: UserRound },
  ]
  return tabs.filter((tab) => tab !== false)
}
