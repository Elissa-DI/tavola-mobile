import { useState } from 'react'
import { View } from 'react-native'

import { toast } from '@/components/common'
import { Button, Chip, Text } from '@/components/ui'
import { getApiErrorMessage } from '@/lib/api-error'
import { tableTitle } from '@/lib/format'

import { useSetTableState } from '../hooks/use-tables'
import { TABLE_STATES, type Table, type TableState } from '../interfaces'
import { STATE_LOOK } from '../lib/table-state'

/**
 * For people with tables.manage. The question and the errors stay inside the
 * sheet: a phone cannot open a second sheet over it, and would hide a toast.
 */
export function StatePicker({
  table,
  busy,
  onDone,
}: {
  table: Table
  /** Orders are still running on it. */
  busy: boolean
  onDone: () => void
}) {
  const setState = useSetTableState()
  const [asking, setAsking] = useState(false)

  const change = (state: TableState) =>
    setState.mutate(
      { table, state },
      {
        onSuccess: () => {
          onDone()
          toast.success(
            `${tableTitle(table.label)} is now ${STATE_LOOK[state].label.toLowerCase()}`,
          )
        },
      },
    )

  const pick = (state: TableState) => {
    if (state === table.state || setState.isPending) return
    if (state === 'available' && busy) setAsking(true)
    else change(state)
  }

  return (
    <View className="gap-3">
      <Text variant="heading">Change the state</Text>
      {asking ? (
        <View className="gap-3 rounded-3xl bg-warning/10 p-4">
          <Text>
            An order is still running here. Free the table anyway? The order itself stays as it is.
          </Text>
          <Button
            label="Free the table"
            size="md"
            loading={setState.isPending}
            onPress={() => change('available')}
          />
          <Button label="Keep it" size="md" variant="outline" onPress={() => setAsking(false)} />
        </View>
      ) : (
        <View className="flex-row flex-wrap gap-2">
          {TABLE_STATES.map((state) => (
            <Chip
              key={state}
              label={STATE_LOOK[state].label}
              icon={STATE_LOOK[state].icon}
              selected={state === table.state}
              onPress={() => pick(state)}
            />
          ))}
        </View>
      )}
      {setState.isError && (
        <Text variant="label" tone="destructive" accessibilityLiveRegion="polite">
          {getApiErrorMessage(setState.error, 'Could not change the table')}
        </Text>
      )}
    </View>
  )
}
