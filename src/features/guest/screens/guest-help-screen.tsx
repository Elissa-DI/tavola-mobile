import { useRouter } from 'expo-router'
import { BellOff, BriefcaseBusiness, LogOut, ScanLine } from 'lucide-react-native'
import { useState } from 'react'
import { View } from 'react-native'

import { ListRow, useConfirm } from '@/components/common'
import { AppHeader, Screen } from '@/components/layout'
import { Enter } from '@/components/motion/enter'
import { Text } from '@/components/ui'
import { useApp } from '@/store/app.store'

import { CallBell } from '../components/call-bell'
import { EmptyPlate } from '../components/empty-plate'
import { NO_NOTE, NoteChips } from '../components/note-chips'
import { useCallWaiter } from '../hooks/use-call-waiter'
import { callNote } from '../lib/call-notes'
import { useCart } from '../store/cart.store'
import { useGuestTable } from '../store/guest-table.store'

export function GuestHelpScreen() {
  const venue = useGuestTable((s) => s.venue)
  const router = useRouter()
  const table = venue?.table
  return (
    <Screen
      header={
        <AppHeader
          title="Need a hand?"
          subtitle={table ? `${table.label} at ${venue.name}` : venue?.name}
        />
      }
      className="flex-grow justify-between gap-8"
    >
      {venue && table ? (
        <CallPanel key={table.code} slug={venue.slug} code={table.code} />
      ) : (
        <EmptyPlate
          icon={BellOff}
          title="Which table are you at?"
          message="Scan the code on your table and you can call a waiter from here."
          action={{ label: 'Scan your table', icon: ScanLine, onPress: () => router.push('/scan') }}
        />
      )}
      <Leaving seated={!!venue} />
    </Screen>
  )
}

function CallPanel({ slug, code }: { slug: string; code: string }) {
  const waiter = useCallWaiter(slug, code)
  const [note, setNote] = useState(NO_NOTE)

  const hint = waiter.rateLimited
    ? 'This table called a lot just now. You can call again in a moment.'
    : waiter.outcome
      ? waiter.outcome.message
      : 'One tap, and somebody comes to your table.'

  return (
    <View className="gap-7 pt-10">
      <CallBell
        calling={waiter.calling}
        secondsLeft={waiter.secondsLeft}
        remaining={waiter.remaining}
        onPress={() => waiter.call(callNote(note.choice, note.typed), () => setNote(NO_NOTE))}
      />
      <Enter key={waiter.failure ?? hint} className="items-center">
        <Text
          accessibilityLiveRegion="polite"
          tone={waiter.failure ? 'destructive' : 'muted'}
          className="max-w-sm text-center"
        >
          {waiter.failure ?? hint}
        </Text>
      </Enter>
      {!waiter.cooling && (
        <View className="gap-3">
          <Text className="text-center font-display text-lg">What do you need?</Text>
          <NoteChips value={note} onChange={setNote} center />
        </View>
      )}
    </View>
  )
}

/** The ways out of the guest portal. */
function Leaving({ seated }: { seated: boolean }) {
  const router = useRouter()
  const confirm = useConfirm()

  const leave = async () => {
    const yes = await confirm({
      icon: LogOut,
      title: 'Leave this table?',
      description:
        'Your cart is emptied. Orders you already sent stay in My orders and are still brought to you.',
      confirmLabel: 'Leave the table',
      cancelLabel: 'Stay',
      tone: 'destructive',
    })
    if (!yes) return
    useApp.getState().setMode(null)
    router.dismissTo('/start')
    useCart.getState().clear()
    useGuestTable.getState().leave()
  }

  return (
    <View className="overflow-hidden rounded-3xl border border-border bg-card">
      {seated && (
        <ListRow
          icon={LogOut}
          title="Leave this table"
          subtitle="When you are done here"
          onPress={() => void leave()}
        />
      )}
      <ListRow
        icon={BriefcaseBusiness}
        title="I work here"
        subtitle="Switch to the staff side"
        onPress={() => {
          useApp.getState().setMode(null)
          router.dismissTo('/start')
        }}
      />
    </View>
  )
}
