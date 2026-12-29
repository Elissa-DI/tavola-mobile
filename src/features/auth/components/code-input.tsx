import { useEffect, useRef, useState } from 'react'
import { Pressable, TextInput, View, type TextInputInstance } from 'react-native'

import { Text } from '@/components/ui'
import { cn } from '@/lib/cn'

const LENGTH = 6
/** Focus during the slide-in is lost, and the keyboard with it. */
const AFTER_TRANSITION_MS = 400

/**
 * Six boxes over one hidden field, so pasting and the code suggestion of the
 * keyboard work.
 */
export function CodeInput({
  value,
  onChange,
  onFull,
  invalid,
  disabled,
}: {
  value: string
  onChange: (value: string) => void
  onFull: (code: string) => void
  invalid: boolean
  disabled: boolean
}) {
  const field = useRef<TextInputInstance>(null)
  const [focused, setFocused] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => field.current?.focus(), AFTER_TRANSITION_MS)
    return () => clearTimeout(timer)
  }, [])

  return (
    <Pressable
      accessible={false}
      onPress={() => field.current?.focus()}
      className={cn('w-full max-w-sm self-center', disabled && 'opacity-60')}
    >
      <View className="flex-row gap-2" aria-hidden importantForAccessibility="no-hide-descendants">
        {Array.from({ length: LENGTH }, (_, i) => (
          <View
            key={i}
            className={cn(
              'h-16 flex-1 items-center justify-center rounded-2xl border bg-card',
              focused && i === Math.min(value.length, LENGTH - 1)
                ? 'border-2 border-ring'
                : 'border-input',
              invalid && 'border-destructive',
            )}
          >
            <Text maxFontSizeMultiplier={1.2} className="font-display-bold text-2xl leading-8">
              {value[i] ?? ''}
            </Text>
          </View>
        ))}
      </View>
      <TextInput
        ref={field}
        value={value}
        editable={!disabled}
        accessibilityLabel="6-digit code"
        keyboardType="number-pad"
        inputMode="numeric"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        caretHidden
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChangeText={(text) => {
          const code = text.replace(/\D/g, '').slice(0, LENGTH)
          onChange(code)
          if (code.length === LENGTH && code !== value) onFull(code)
        }}
        className="absolute inset-0 text-transparent opacity-0"
      />
    </Pressable>
  )
}
