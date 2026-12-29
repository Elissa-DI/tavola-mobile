import { Redirect, useRouter } from 'expo-router'
import { Plus, ScanLine, Send, ShoppingBag, UtensilsCrossed } from 'lucide-react-native'
import { View } from 'react-native'

import { useConfirm } from '@/components/common'
import { AppHeader, Screen } from '@/components/layout'
import { Button, Text } from '@/components/ui'
import type { PayTiming } from '@/features/venue-settings'
import { formatCents } from '@/lib/format'

import { BottomBar } from '../components/bottom-bar'
import { CartLineRow } from '../components/cart-line-row'
import { CheckoutForm } from '../components/checkout-form'
import { EmptyPlate } from '../components/empty-plate'
import { useCheckout } from '../hooks/use-checkout'
import { useDishSheet } from '../hooks/use-dish-sheet'
import { useGuestMenu, useTableInfo } from '../hooks/use-guest-queries'
import type { CartLine, GuestMenu, LineProblem } from '../interfaces'
import { cartCents, MAX_LINES } from '../lib/cart-lines'
import { findDish } from '../lib/menu'
import { useCart } from '../store/cart.store'
import { useGuestTable, type GuestVenue } from '../store/guest-table.store'
import { useMyOrders } from '../store/orders.store'

/** Said before the guest sends anything. */
const PAY_NOTE: Record<PayTiming, string> = {
  first: 'You pay a member of staff first, then we prepare your order.',
  after: 'You pay at the end.',
  any: 'You can pay a member of staff whenever you like.',
}

export function GuestCartScreen() {
  const venue = useGuestTable((s) => s.venue)
  const empty = useCart((s) => s.lines.length === 0)
  if (!venue) return <Redirect href="/start" />
  return empty ? <EmptyCart venue={venue} /> : <Cart venue={venue} />
}

const place = (venue: GuestVenue) =>
  venue.table ? `We bring it to ${venue.table.label}` : venue.name

function EmptyCart({ venue }: { venue: GuestVenue }) {
  const router = useRouter()
  const running = useMyOrders((s) => s.orders.find((o) => o.slug === venue.slug && !o.finished))
  return (
    <Screen header={<AppHeader title="Your order" subtitle={venue.name} />} className="flex-grow">
      {running ? (
        <EmptyPlate
          icon={UtensilsCrossed}
          title="Your order is in good hands"
          message="Follow it live, or have another look at the menu."
          action={{
            label: 'Follow my order',
            onPress: () =>
              router.push({
                pathname: '/track/[slug]/[token]',
                params: { slug: running.slug, token: running.token },
              }),
          }}
        />
      ) : (
        <EmptyPlate
          icon={ShoppingBag}
          title="Your plate is empty"
          message="Pick something you like and it will wait for you here."
          action={{ label: 'See the menu', onPress: () => router.navigate('/menu') }}
        />
      )}
    </Screen>
  )
}

/** The server's answer, or what the newest menu already tells. */
function problemOf(line: CartLine, menu: GuestMenu | undefined): LineProblem | undefined {
  if (line.problem) return line.problem
  if (!menu || findDish(menu, line.menu_item_id)?.available) return undefined
  return { code: 'unavailable', message: `${line.name} is not available any more` }
}

function Cart({ venue }: { venue: GuestVenue }) {
  const router = useRouter()
  const confirm = useConfirm()
  const { lines, setQuantity, clear } = useCart()
  const menu = useGuestMenu(venue.slug)
  const info = useTableInfo(venue.slug, venue.table?.code)
  const { form, submit, failure, sending } = useCheckout(venue)
  const { show, sheet } = useDishSheet(venue.slug, true)

  const problems = lines.map((line) => problemOf(line, menu.data))
  const stopped =
    info.data?.state === 'out_of_service'
      ? 'This table is not taking orders right now. Please ask a member of staff.'
      : lines.length > MAX_LINES
        ? `One order can hold ${MAX_LINES} different dishes. Please send the rest separately.`
        : problems.some(Boolean)
          ? 'Some dishes changed since you picked them. Check the marked ones.'
          : failure
  const blocked = problems.some(Boolean) || lines.length > MAX_LINES

  const edit = (line: CartLine) => {
    const dish = findDish(menu.data, line.menu_item_id)
    return dish?.available ? () => show(dish, line) : undefined
  }
  const empty = async () => {
    const yes = await confirm({
      title: 'Empty your cart?',
      description: 'All dishes you picked are removed.',
      confirmLabel: 'Empty the cart',
      cancelLabel: 'Keep them',
      tone: 'destructive',
    })
    if (yes) clear()
  }

  return (
    <View className="flex-1 bg-background">
      <Screen
        header={
          <AppHeader
            title="Your order"
            subtitle={place(venue)}
            right={<Button label="Empty" size="sm" variant="ghost" onPress={() => void empty()} />}
          />
        }
      >
        {lines.map((line, i) => (
          <CartLineRow
            key={line.uid}
            line={line}
            problem={problems[i]}
            onEdit={edit(line)}
            onQuantity={(quantity) => setQuantity(line.uid, quantity)}
          />
        ))}
        <Button
          label="Add something else"
          icon={Plus}
          size="md"
          variant="ghost"
          className="mt-2 self-start px-0"
          onPress={() => router.navigate('/menu')}
        />
        {venue.table && <CheckoutForm form={form} askDrinks={lines.length > 1} />}
        {venue.table && menu.data?.pay_timing && (
          <Text variant="label" tone="muted" className="mt-3 font-sans">
            {PAY_NOTE[menu.data.pay_timing]}
          </Text>
        )}
      </Screen>
      <BottomBar>
        {!!stopped && venue.table && (
          <Text variant="label" tone="destructive" accessibilityLiveRegion="assertive">
            {stopped}
          </Text>
        )}
        <View className="flex-row items-center gap-5">
          <View>
            <Text variant="caption" tone="muted">
              Total
            </Text>
            <Text className="font-display-bold text-2xl leading-8">
              {formatCents(cartCents(lines), lines[0].currency)}
            </Text>
          </View>
          {venue.table ? (
            <Button
              label={sending ? 'Sending' : 'Send order'}
              icon={Send}
              loading={sending}
              disabled={blocked || info.data?.state === 'out_of_service'}
              onPress={() => void submit()}
              className="flex-1"
            />
          ) : (
            <Button
              label="Scan your table"
              icon={ScanLine}
              onPress={() => router.push('/scan')}
              className="flex-1"
            />
          )}
        </View>
      </BottomBar>
      {sheet}
    </View>
  )
}
