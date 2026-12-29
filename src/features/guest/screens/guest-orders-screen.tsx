import { useIsFocused, useRouter } from 'expo-router'
import { ReceiptText } from 'lucide-react-native'
import { FlatList, RefreshControl } from 'react-native'

import { AppHeader, Screen } from '@/components/layout'
import { Enter } from '@/components/motion/enter'

import { EmptyPlate } from '../components/empty-plate'
import { OrderStub } from '../components/order-stub'
import { useOrderStates } from '../hooks/use-guest-queries'
import { useOrderAgain } from '../hooks/use-order-again'
import { usePull } from '../hooks/use-pull'
import { useMyOrders } from '../store/orders.store'

export function GuestOrdersScreen() {
  const router = useRouter()
  const focused = useIsFocused()
  const orders = useMyOrders((s) => s.orders)
  const states = useOrderStates(focused ? orders : [], { fast: true })
  const pull = usePull(() => Promise.all(states.map((s) => s.refetch())))
  const { orderAgain, busy } = useOrderAgain()

  const running = orders.filter((o) => !o.finished).length
  const subtitle =
    running === 0
      ? 'From this phone, last 7 days'
      : running === 1
        ? '1 on the go'
        : `${running} on the go`
  const header = <AppHeader title="My orders" subtitle={subtitle} />

  if (orders.length === 0) {
    return (
      <Screen header={<AppHeader title="My orders" />} className="flex-grow">
        <EmptyPlate
          icon={ReceiptText}
          title="Nothing ordered yet"
          message="Orders you send from this phone show up here, live."
          action={{ label: 'See the menu', onPress: () => router.navigate('/menu') }}
        />
      </Screen>
    )
  }
  return (
    <Screen header={header} scroll={false}>
      <FlatList
        data={orders}
        extraData={[states, busy]}
        keyExtractor={(order) => order.token}
        showsVerticalScrollIndicator={false}
        contentContainerClassName="pb-6 pt-3"
        refreshControl={<RefreshControl {...pull} />}
        renderItem={({ item, index }) => (
          <Enter index={index}>
            <OrderStub
              order={item}
              live={states[index]?.data}
              failed={!!states[index]?.isError}
              again={{
                busy: busy === item.token,
                disabled: busy !== null,
                onPress: () => void orderAgain(item),
              }}
            />
          </Enter>
        )}
      />
    </Screen>
  )
}
