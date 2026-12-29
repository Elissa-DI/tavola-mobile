import { LayoutGrid } from 'lucide-react-native'
import { ScrollView, View } from 'react-native'

import { Chip } from '@/components/ui'

import { TABLE_STATES, type Table, type TableState } from '../interfaces'
import { STATE_LOOK } from '../lib/table-state'

/** Only states that occur are offered, so nobody taps into an empty list. */
export function StateFilter({
  tables,
  value,
  onChange,
}: {
  tables: Table[]
  value: TableState | null
  onChange: (value: TableState | null) => void
}) {
  const count = (state: TableState) => tables.filter((t) => t.state === state).length
  return (
    <View className="-mx-5 h-11">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2 px-5"
      >
        <Chip
          label={`All ${tables.length}`}
          icon={LayoutGrid}
          selected={value === null}
          onPress={() => onChange(null)}
        />
        {TABLE_STATES.filter((state) => count(state) > 0 || state === value).map((state) => (
          <Chip
            key={state}
            label={`${STATE_LOOK[state].label} ${count(state)}`}
            icon={STATE_LOOK[state].icon}
            selected={state === value}
            onPress={() => onChange(state === value ? null : state)}
          />
        ))}
      </ScrollView>
    </View>
  )
}
