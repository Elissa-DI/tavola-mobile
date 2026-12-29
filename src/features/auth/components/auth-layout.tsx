import { StatusBar } from 'expo-status-bar'
import { ArrowLeft } from 'lucide-react-native'
import type { ReactNode } from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { Logo } from '@/components/brand/logo'
import { Enter } from '@/components/motion/enter'
import { IconButton, Text } from '@/components/ui'

/**
 * The frame of the sign-in screens: an emerald cover with the title, and the
 * form on a sheet that lies over it.
 */
export function AuthLayout({
  title,
  body,
  onBack,
  children,
  footer,
}: {
  title: string
  body: string
  /** Left out when there is no way back, as with a forced password change. */
  onBack?: () => void
  children: ReactNode
  /** Quiet links under the form. */
  footer?: ReactNode
}) {
  const insets = useSafeAreaInsets()
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      className="flex-1 bg-ink"
    >
      <StatusBar style="light" />
      <View pointerEvents="none" className="absolute -right-28 -top-24 h-80 w-80">
        <View className="absolute inset-0 rounded-full border border-champagne/25" />
        <View className="absolute inset-5 rounded-full border border-champagne/15" />
        <View className="absolute inset-20 rounded-full bg-champagne/5" />
      </View>
      <ScrollView
        className="flex-1"
        contentContainerClassName="grow"
        bounces={false}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View
          className="w-full max-w-xl self-center px-6 pb-8"
          style={{ paddingTop: insets.top + 12 }}
        >
          <View className="h-12 flex-row items-center justify-between">
            {onBack ? (
              <IconButton
                icon={ArrowLeft}
                label="Back"
                onPress={onBack}
                className="border-white/20 bg-white/10"
                iconClassName="text-white"
              />
            ) : (
              <View />
            )}
            <Logo size={36} word={false} inverted />
          </View>
          <Text variant="hero" className="mt-7 text-white">
            {title}
          </Text>
          <Text className="mt-2 text-white/75">{body}</Text>
        </View>
        <View className="grow rounded-t-4xl bg-background">
          <Enter className="w-full max-w-xl grow self-center px-6 pt-8">
            <View className="gap-5">{children}</View>
            <View
              className="mt-auto items-center pt-6"
              style={{ paddingBottom: Math.max(insets.bottom, 16) }}
            >
              {footer}
            </View>
          </Enter>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
