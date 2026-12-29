import { useRouter } from 'expo-router'
import { BellRing, UtensilsCrossed } from 'lucide-react-native'
import { useState, type ComponentProps, type ReactElement } from 'react'
import { ScrollView, View, type RefreshControl } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { Enter } from '@/components/motion/enter'
import { Button, Text } from '@/components/ui'
import { formatCents, tableTitle } from '@/lib/format'

import type { TrackedOrder } from '../interfaces'
import { headline, isFinished } from '../lib/tracking'
import { useGuestTable } from '../store/guest-table.store'
import { useMyOrders } from '../store/orders.store'
import { CallWaiterSheet } from './call-waiter-sheet'
import { Celebration } from './celebration'
import { OrderPlate, partColor } from './order-plate'
import { PartCard } from './part-card'

/** An order, live: the plate, its parts, the total and a way to call somebody. */
export function Tracking({
  slug,
  order,
  stale,
  celebrate,
  refresh,
}: {
  slug: string
  order: TrackedOrder
  stale: boolean
  celebrate: boolean
  refresh: ReactElement<ComponentProps<typeof RefreshControl>>
}) {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const [calling, setCalling] = useState(false)
  const now = headline(order)
  const finished = isFinished(order)

  // Only the phone that ordered, or sits at a table there, knows a table code.
  const ordered = useMyOrders((s) => s.orders.find((o) => o.token === order.token)?.table.code)
  const seated = useGuestTable((s) => (s.venue?.slug === slug ? s.venue.table?.code : undefined))
  const code = seated ?? ordered
  const about = [order.code, order.table_label && tableTitle(order.table_label), order.guest_name]
  const fresh = celebrate && now.status === 'received'

  return (
    <>
      <ScrollView showsVerticalScrollIndicator={false} refreshControl={refresh}>
        <View className="items-center rounded-b-4xl bg-ink px-6 pb-9 pt-2">
          <View>
            <OrderPlate order={order} status={now.status} />
            {celebrate && <Celebration />}
          </View>
          <Enter key={now.status} className="mt-7 items-center gap-1.5">
            <View accessibilityLiveRegion="polite" className="items-center gap-1.5">
              <Text variant="hero" className="text-center text-white">
                {fresh ? `Thank you${order.guest_name ? `, ${order.guest_name}` : ''}` : now.title}
              </Text>
              <Text className="text-center text-white/75">
                {fresh ? 'We have your order and will start it shortly.' : now.text}
              </Text>
            </View>
          </Enter>
          <Text variant="label" className="mt-5 text-center text-champagne">
            {about.filter(Boolean).join('  ·  ')}
          </Text>
        </View>

        <View className="w-full max-w-2xl self-center px-5 pb-8">
          {order.parts.map((part, i) => (
            <PartCard key={part.name} part={part} currency={order.currency} color={partColor(i)} />
          ))}
          <View className="flex-row items-baseline justify-between pt-6">
            <Text className="font-display text-lg">Total</Text>
            <Text className="font-display-bold text-3xl leading-10">
              {formatCents(order.subtotal_cents, order.currency)}
            </Text>
          </View>
          <Text variant="label" tone="muted" className="mt-1 font-sans">
            {stale
              ? 'We lost the connection. This page catches up by itself.'
              : finished
                ? 'You pay with a member of staff, as usual.'
                : 'This page updates by itself. Keep it open or come back any time.'}
          </Text>
        </View>
      </ScrollView>
      <View
        className="border-t border-border bg-background"
        style={{ paddingBottom: Math.max(insets.bottom, 16) }}
      >
        <View className="w-full max-w-2xl flex-row gap-3 self-center px-5 pt-3">
          <Button
            label="Menu"
            icon={UtensilsCrossed}
            variant={code ? 'outline' : 'primary'}
            className={code ? undefined : 'flex-1'}
            onPress={() =>
              seated
                ? router.dismissTo('/menu')
                : router.push({ pathname: '/v/[slug]', params: { slug } })
            }
          />
          {code && (
            <Button
              label="Call a waiter"
              icon={BellRing}
              className="flex-1"
              onPress={() => setCalling(true)}
            />
          )}
        </View>
      </View>
      {code && (
        <CallWaiterSheet slug={slug} code={code} open={calling} onClose={() => setCalling(false)} />
      )}
    </>
  )
}
