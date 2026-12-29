import { View } from 'react-native'

import { Chip, Input } from '@/components/ui'

import { CALL_NOTES, NOTE_MAX, OTHER } from '../lib/call-notes'

export interface CallNoteDraft {
  choice: string | null
  typed: string
}

export const NO_NOTE: CallNoteDraft = { choice: null, typed: '' }

/** What the waiter should bring. All of it may stay empty. */
export function NoteChips({
  value,
  onChange,
  center,
}: {
  value: CallNoteDraft
  onChange: (value: CallNoteDraft) => void
  center?: boolean
}) {
  return (
    <View className="gap-4">
      <View
        className={center ? 'flex-row flex-wrap justify-center gap-2' : 'flex-row flex-wrap gap-2'}
      >
        {CALL_NOTES.map(({ text, icon }) => (
          <Chip
            key={text}
            label={text}
            icon={icon}
            selected={value.choice === text}
            onPress={() => onChange({ ...value, choice: value.choice === text ? null : text })}
          />
        ))}
      </View>
      {(value.choice !== null || value.typed !== '') && (
        <Input
          key={value.choice === OTHER ? 'other' : 'extra'}
          placeholder={value.choice === OTHER ? 'Tell us what you need' : 'Anything to add?'}
          autoFocus={value.choice === OTHER}
          maxLength={NOTE_MAX - 30}
          value={value.typed}
          onChangeText={(typed) => onChange({ ...value, typed })}
        />
      )}
    </View>
  )
}
