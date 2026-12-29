import { Ban } from 'lucide-react-native'
import { useState } from 'react'
import { View } from 'react-native'

import { toast } from '@/components/common'
import { Button, Chip, Input, Sheet, Text } from '@/components/ui'
import { getApiErrorMessage } from '@/lib/api-error'

import { useCancelOrder } from '../../hooks/use-order-actions'
import type { Order } from '../../interfaces'
import { placeOf } from '../../lib/place'

const REASONS = ['Guest changed their mind', 'Wrong table', 'Taking too long', 'Dish ran out']

/** Asks why, and says what happens. Sending the reason is the confirmation. */
export function CancelSheet({
  order,
  open,
  onClose,
}: {
  order: Order
  open: boolean
  onClose: () => void
}) {
  const [reason, setReason] = useState('')
  const cancel = useCancelOrder()
  const partlyServed = (order.tickets ?? []).some((t) => t.status === 'served')

  const submit = () =>
    cancel.mutate(
      { id: order.id, reason: reason.trim() },
      {
        onSuccess: () => {
          onClose()
          toast.success('Order cancelled')
        },
      },
    )

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={`Cancel the order for ${placeOf(order)}?`}
      description={
        partlyServed
          ? 'What was already served stays on the bill. Everything else stops. This cannot be undone.'
          : 'The stations stop working on it. This cannot be undone.'
      }
      footer={
        <>
          {cancel.isError && (
            <Text variant="label" tone="destructive" accessibilityLiveRegion="polite">
              {getApiErrorMessage(cancel.error, 'Could not cancel the order')}
            </Text>
          )}
          <Button
            label="Cancel order"
            icon={Ban}
            variant="destructive"
            disabled={reason.trim() === ''}
            loading={cancel.isPending}
            onPress={submit}
          />
          <Button label="Keep order" variant="outline" onPress={onClose} />
        </>
      }
    >
      <View className="gap-4">
        <View className="flex-row flex-wrap gap-2">
          {REASONS.map((text) => (
            <Chip
              key={text}
              label={text}
              selected={reason === text}
              onPress={() => setReason(text)}
            />
          ))}
        </View>
        <Input
          label="Reason"
          value={reason}
          onChangeText={setReason}
          maxLength={200}
          placeholder="Tell the team why"
        />
      </View>
    </Sheet>
  )
}
