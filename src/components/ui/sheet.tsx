import type { ReactNode } from 'react'
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { Text } from './text'

/** Slides up from the bottom. Actions go in `footer`, which stays in view. */
export function Sheet({
  open,
  onClose,
  title,
  description,
  children,
  footer,
}: {
  open: boolean
  onClose: () => void
  title?: string
  description?: string
  children?: ReactNode
  footer?: ReactNode
}) {
  const insets = useSafeAreaInsets()
  return (
    <Modal
      visible={open}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1 justify-end"
      >
        <Pressable
          accessibilityLabel="Close"
          onPress={onClose}
          className="absolute inset-0 bg-black/50"
        />
        <View
          accessibilityViewIsModal
          className="max-h-[88%] w-full max-w-xl self-center rounded-t-4xl bg-background px-5 pt-3"
          style={{ paddingBottom: insets.bottom + 16 }}
        >
          <View className="mb-4 h-1.5 w-12 self-center rounded-full bg-muted-foreground/30" />
          {title && <Text variant="title">{title}</Text>}
          {description && (
            <Text tone="muted" className="mt-1">
              {description}
            </Text>
          )}
          {children && (
            <ScrollView
              className="mt-4 shrink"
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {children}
            </ScrollView>
          )}
          {footer && <View className="gap-3 pt-4">{footer}</View>}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}
