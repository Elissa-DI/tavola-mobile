import type { LucideIcon } from 'lucide-react-native'
import { Eye, EyeOff } from 'lucide-react-native'
import { useState, type Ref } from 'react'
import {
  Pressable,
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
} from 'react-native'

import { cn } from '@/lib/cn'

import { Icon } from './icon'
import { Text } from './text'

export interface InputProps extends TextInputProps {
  label?: string
  error?: string
  hint?: string
  icon?: LucideIcon
  /** Hides the text and adds a button to show it. */
  password?: boolean
  containerClassName?: string
  ref?: Ref<TextInputInstance>
}

export function Input({
  label,
  error,
  hint,
  icon,
  password = false,
  multiline,
  className,
  containerClassName,
  onFocus,
  onBlur,
  ref,
  ...props
}: InputProps) {
  const [focused, setFocused] = useState(false)
  const [hidden, setHidden] = useState(password)

  return (
    <View className={cn('gap-2', containerClassName)}>
      {label && <Text variant="label">{label}</Text>}
      <View
        className={cn(
          'min-h-14 flex-row items-center gap-3 rounded-2xl border bg-card px-4',
          focused ? 'border-ring' : 'border-input',
          error && 'border-destructive',
        )}
      >
        {icon && <Icon as={icon} className={focused ? 'text-primary' : 'text-muted-foreground'} />}
        <TextInput
          ref={ref}
          accessibilityLabel={label ?? props.placeholder}
          secureTextEntry={hidden}
          multiline={multiline}
          placeholderClassName="text-muted-foreground"
          className={cn(
            'flex-1 py-3 font-sans text-base leading-5 text-foreground web:outline-none',
            multiline && 'min-h-24',
            className,
          )}
          textAlignVertical={multiline ? 'top' : 'center'}
          onFocus={(event) => {
            setFocused(true)
            onFocus?.(event)
          }}
          onBlur={(event) => {
            setFocused(false)
            onBlur?.(event)
          }}
          {...props}
        />
        {password && (
          <Pressable
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            onPress={() => setHidden((now) => !now)}
          >
            <Icon as={hidden ? Eye : EyeOff} className="text-muted-foreground" />
          </Pressable>
        )}
      </View>
      {error ? (
        <Text variant="caption" tone="destructive" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : (
        hint && (
          <Text variant="caption" tone="muted">
            {hint}
          </Text>
        )
      )}
    </View>
  )
}
