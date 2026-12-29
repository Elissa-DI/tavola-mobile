import { useRouter } from 'expo-router'
import { ArrowLeft, ChevronDown, Trash2 } from 'lucide-react-native'
import { View } from 'react-native'

import { useConfirm } from '@/components/common'
import { Screen } from '@/components/layout'
import { PressableScale } from '@/components/motion/pressable-scale'
import { Icon, IconButton, SkeletonList, Text } from '@/components/ui'
import { formatCents } from '@/lib/format'

import { DishSheet } from '../components/new-order/dish-sheet'
import { MenuStep } from '../components/new-order/menu-step'
import { PlaceStep } from '../components/new-order/place-step'
import { ReviewStep } from '../components/new-order/review-step'
import { SentStep } from '../components/new-order/sent-step'
import { SummaryBar } from '../components/new-order/summary-bar'
import { useMenuSections } from '../hooks/use-menu'
import { useNewOrder } from '../hooks/use-new-order'
import { usePlaceOrder } from '../hooks/use-place-order'
import { countOf, totalCents } from '../lib/dish'
import { useDraft } from '../store/draft.store'

const TITLE = { place: 'Where does it go?', review: 'Your order', menu: '', sent: '' } as const

/** Takes an order: where it goes, what the guest wants, one last look, sent. */
export function NewOrderScreen() {
  const router = useRouter()
  const confirm = useConfirm()
  const flow = useNewOrder()
  const draft = useDraft()
  const placeOrder = usePlaceOrder(flow.finish)
  const currency = useMenuSections('', null).categories[0]?.data[0]?.currency ?? 'USD'
  const { step, dish } = flow
  const count = countOf(draft.lines)

  const empty = async () => {
    const ok = await confirm({
      title: 'Empty this order?',
      description: 'All dishes picked so far are removed.',
      confirmLabel: 'Empty order',
      tone: 'destructive',
      icon: Trash2,
    })
    if (ok) draft.reset()
  }

  const header = step !== 'sent' && (
    <View className="min-h-16 flex-row items-center gap-3 px-5 py-2">
      {flow.canGoBack && <IconButton icon={ArrowLeft} label="Back" onPress={() => flow.back()} />}
      {step === 'place' ? (
        <Text variant="title" className="flex-1">
          {TITLE.place}
        </Text>
      ) : (
        <PressableScale
          onPress={flow.askPlace}
          accessibilityLabel={`${flow.place}. Change where the order goes`}
          className="min-h-12 flex-1 justify-center"
        >
          <Text variant="caption" tone="muted">
            {step === 'review' ? TITLE.review : 'New order'} for
          </Text>
          <View className="flex-row items-center gap-1.5">
            <Text variant="title" numberOfLines={1} className="shrink">
              {flow.place}
            </Text>
            <Icon as={ChevronDown} size={20} className="text-primary" />
          </View>
        </PressableScale>
      )}
      {count > 0 && (
        <IconButton icon={Trash2} label="Empty this order" onPress={() => void empty()} />
      )}
    </View>
  )

  return (
    <Screen scroll={false} header={header}>
      {!flow.ready ? (
        <SkeletonList rows={5} />
      ) : step === 'sent' && flow.sent ? (
        <SentStep
          order={flow.sent}
          onAgain={flow.startAgain}
          onFollow={() => {
            const { id } = flow.sent!
            flow.startAgain()
            router.push({ pathname: '/order/[id]', params: { id } })
          }}
        />
      ) : step === 'place' ? (
        <PlaceStep
          tableId={draft.tableId}
          takeaway={draft.type === 'takeaway'}
          onPick={(place) => {
            draft.set(place)
            flow.pickedPlace()
          }}
        />
      ) : step === 'review' ? (
        <ReviewStep
          currency={currency}
          busyId={flow.busyId}
          sending={placeOrder.isPending}
          onEdit={(line) => void flow.open(line.menu_item_id, { line })}
          onSend={() => placeOrder.mutate()}
          onBack={() => flow.back()}
        />
      ) : (
        <>
          <MenuStep
            busyId={flow.busyId}
            onOpen={(item) => void flow.open(item.id)}
            onAdd={(item) => void flow.open(item.id, { quick: true })}
          />
          {count > 0 && (
            <SummaryBar
              count={count}
              total={formatCents(totalCents(draft.lines), currency)}
              onPress={flow.review}
            />
          )}
        </>
      )}
      {dish && (
        <DishSheet
          key={dish.opening}
          dish={dish.item}
          line={dish.line}
          open={flow.dishOpen}
          onClose={flow.closeDish}
          onDone={flow.finishDish}
        />
      )}
    </Screen>
  )
}
