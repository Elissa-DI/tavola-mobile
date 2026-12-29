import { useRouter } from 'expo-router'
import { ChefHat, ChevronRight, NotebookPen } from 'lucide-react-native'
import { View } from 'react-native'

import { PressableScale } from '@/components/motion/pressable-scale'
import { Badge, Icon, Text } from '@/components/ui'
import { Elapsed } from '@/features/calls'
import { orderCode } from '@/lib/format'

import { useBoard } from '../../hooks/use-station-work'
import type { Ticket } from '../../interfaces'
import { joinNames, placeOfTicket } from '../../lib/place'
import { TICKET_STATUS } from '../../lib/status'
import { ItemLine } from '../item-line'
import { PrepareButton } from '../prepare-button'
import { Section } from './section'

/** Minutes a ticket may take before it counts as late, when no dish says. */
const DEFAULT_PREP = 15

function StationCard({ ticket, showStation }: { ticket: Ticket; showStation: boolean }) {
  const router = useRouter()
  const look = TICKET_STATUS[ticket.status]
  const place = placeOfTicket(ticket)
  return (
    <View className="mb-4 gap-4 rounded-4xl border border-border bg-card p-5">
      <PressableScale
        scaleTo={0.985}
        accessibilityLabel={`${place}, ${look.label}. Open the order`}
        onPress={() => router.push({ pathname: '/order/[id]', params: { id: ticket.order_id } })}
        className="gap-2"
      >
        <View className="flex-row items-center justify-between gap-3">
          <Badge label={look.label} icon={look.icon} tone={look.tone} />
          <View className="flex-row items-center gap-1">
            <Elapsed since={ticket.queued_at} limit={ticket.est_prep_minutes || DEFAULT_PREP} />
            <Icon as={ChevronRight} size={18} className="text-muted-foreground" />
          </View>
        </View>
        <Text variant="title" numberOfLines={2}>
          {place}
        </Text>
        <Text variant="caption" tone="muted">
          {[orderCode(ticket.order_id), showStation && ticket.station_name]
            .filter(Boolean)
            .join(' · ')}
        </Text>
      </PressableScale>
      <View className="gap-3">
        {(ticket.items ?? []).map((item) => (
          <ItemLine key={item.id} item={item} />
        ))}
      </View>
      {ticket.order_notes ? (
        <View className="flex-row items-start gap-3 rounded-2xl bg-champagne p-3">
          <Icon as={NotebookPen} size={16} className="mt-0.5 text-champagne-foreground" />
          <Text variant="label" className="flex-1 text-champagne-foreground">
            {ticket.order_notes}
          </Text>
        </View>
      ) : null}
      <PrepareButton ticket={ticket} />
    </View>
  )
}

/** What the kitchen or the bar has to make now. Started ones come first. */
export function StationSection() {
  const board = useBoard()
  const stations = board.data?.stations ?? []
  const work = (board.data?.tickets ?? [])
    .filter((t) => t.status === 'queued' || t.status === 'preparing')
    .sort(
      (a, b) =>
        Number(b.status === 'preparing') - Number(a.status === 'preparing') ||
        a.queued_at.localeCompare(b.queued_at),
    )
  const unplaced = board.data && stations.length === 0

  return (
    <Section
      title="To prepare"
      count={work.length}
      query={board}
      empty={{
        icon: ChefHat,
        title: unplaced ? 'You are not at a station yet' : 'Nothing to prepare',
        message: unplaced
          ? 'Ask a manager to add you to the kitchen or the bar.'
          : `New orders for ${joinNames(stations.map((s) => s.name)) || 'your station'} show here by themselves.`,
      }}
    >
      {work.map((ticket) => (
        <StationCard key={ticket.id} ticket={ticket} showStation={stations.length > 1} />
      ))}
    </Section>
  )
}
