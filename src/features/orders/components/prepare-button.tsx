import { ChefHat, CircleCheck } from 'lucide-react-native'

import { Button } from '@/components/ui'

import { usePrepare } from '../hooks/use-prepare'
import type { Ticket } from '../interfaces'

/** The one thing a station presses next: start, then done. */
export function PrepareButton({ ticket }: { ticket: Ticket }) {
  const prepare = usePrepare()
  const loading = prepare.pendingId === ticket.id
  if (ticket.status === 'queued') {
    return (
      <Button
        label="Start preparing"
        icon={ChefHat}
        loading={loading}
        onPress={() => prepare.start(ticket)}
      />
    )
  }
  if (ticket.status === 'preparing') {
    return (
      <Button
        label="Done"
        icon={CircleCheck}
        loading={loading}
        onPress={() => prepare.finish(ticket)}
      />
    )
  }
  return null
}
