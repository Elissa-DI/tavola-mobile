import type { ReactNode } from 'react'
import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { cn } from '@/lib/cn'

/**
 * The frame of every screen: safe areas, side margins, a readable width on
 * tablets, keyboard, pull to refresh.
 */
export function Screen({
  children,
  header,
  footer,
  scroll = true,
  refreshing = false,
  onRefresh,
  className,
}: {
  children: ReactNode
  /** Stays at the top, usually an AppHeader. */
  header?: ReactNode
  /** Stays at the bottom, usually the main button. */
  footer?: ReactNode
  /** Off for screens whose content is a FlatList. */
  scroll?: boolean
  refreshing?: boolean
  onRefresh?: () => void
  className?: string
}) {
  const insets = useSafeAreaInsets()
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top }}
    >
      <View className="w-full max-w-2xl flex-1 self-center">
        {header}
        {scroll ? (
          <ScrollView
            className="flex-1"
            contentContainerClassName={cn('px-5 pb-8 pt-2', className)}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            refreshControl={
              onRefresh ? (
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
              ) : undefined
            }
          >
            {children}
          </ScrollView>
        ) : (
          <View className={cn('flex-1 px-5', className)}>{children}</View>
        )}
        {footer && (
          <View
            className="border-t border-border bg-background px-5 pt-3"
            style={{ paddingBottom: Math.max(insets.bottom, 16) }}
          >
            {footer}
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  )
}
