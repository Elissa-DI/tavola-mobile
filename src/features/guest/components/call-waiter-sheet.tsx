import { BellRing } from 'lucide-react-native'
import { useState } from 'react'

import { toast } from '@/components/common'
import { Button, Sheet, Text } from '@/components/ui'

import { useCallWaiter } from '../hooks/use-call-waiter'
import { callNote } from '../lib/call-notes'
import { NO_NOTE, NoteChips } from './note-chips'

/** Calls a waiter from the tracking screen. */
export function CallWaiterSheet({
  slug,
  code,
  open,
  onClose,
}: {
  slug: string
  code: string
  open: boolean
  onClose: () => void
}) {
  const waiter = useCallWaiter(slug, code)
  const [note, setNote] = useState(NO_NOTE)

  const send = () =>
    waiter.call(callNote(note.choice, note.typed), ({ message }) => {
      setNote(NO_NOTE)
      onClose()
      toast.success('Your call was sent', message)
    })

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Call a waiter"
      description="Tell them what to bring, or just call."
      footer={
        <>
          {waiter.failure && (
            <Text variant="label" tone="destructive" accessibilityLiveRegion="assertive">
              {waiter.failure}
            </Text>
          )}
          <Button
            label={waiter.cooling ? `Call again in ${waiter.secondsLeft} s` : 'Call now'}
            icon={BellRing}
            loading={waiter.calling}
            disabled={waiter.cooling}
            onPress={send}
          />
        </>
      }
    >
      <NoteChips value={note} onChange={setNote} />
    </Sheet>
  )
}
