import { Armchair, ChefHat, ReceiptText } from 'lucide-react-native'
import { View } from 'react-native'

import { StatCard } from '@/components/common'
import { useTables } from '@/features/tables'
import { useCan, useSession } from '@/store/session.store'

import { useLiveTickets, useOrders } from '../../hooks/use-orders'
import { byOrder, isToday } from '../../lib/place'

/** The room in three numbers. */
export function FloorFigures() {
  const me = useSession((s) => s.user?.id)
  const canViewOrders = useCan('orders.view')
  const canViewTables = useCan('tables.view')
  const orders = useOrders()
  const live = useLiveTickets()
  const tables = useTables()

  const mine = (orders.data ?? []).filter((o) => o.created_by === me && isToday(o.placed_at))
  const cooking = byOrder((live.data ?? []).filter((t) => t.status !== 'ready'))
  const free = (tables.data ?? []).filter((t) => t.active && t.state === 'available')

  return (
    <View className="mt-8 flex-row gap-3">
      {canViewOrders && (
        <>
          <StatCard
            label="Preparing"
            value={cooking.length}
            icon={ChefHat}
            tone="warning"
            loading={live.isLoading}
          />
          <StatCard
            label="Mine today"
            value={mine.length}
            icon={ReceiptText}
            tone="primary"
            loading={orders.isLoading}
          />
        </>
      )}
      {canViewTables && (
        <StatCard
          label="Free tables"
          value={free.length}
          icon={Armchair}
          tone="success"
          loading={tables.isLoading}
        />
      )}
    </View>
  )
}
