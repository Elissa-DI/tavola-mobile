import type { LucideIcon } from 'lucide-react-native'
import { BellRing, CircleAlert, CircleCheck } from 'lucide-react-native'
import { useEffect } from 'react'
import { Pressable, View } from 'react-native'
import { FadeInUp, FadeOutUp } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { create } from 'zustand'

import { AnimatedView } from '@/components/motion/animated'
import { Icon, Text } from '@/components/ui'
import { haptics } from '@/lib/haptics'

type Kind = 'success' | 'error' | 'notice'

interface ToastItem {
  id: number
  kind: Kind
  title: string
  message?: string
  onPress?: () => void
}

const useToasts = create<{ current: ToastItem | null }>(() => ({ current: null }))
let nextId = 1

function show(kind: Kind, title: string, options: { message?: string; onPress?: () => void } = {}) {
  useToasts.setState({ current: { id: nextId++, kind, title, ...options } })
  if (kind === 'error') haptics.error()
  else haptics.success()
}

/** Short news at the top of the screen. The newest replaces the one before. */
export const toast = {
  success: (title: string, message?: string) => show('success', title, { message }),
  error: (title: string, message?: string) => show('error', title, { message }),
  /** News that can be opened, e.g. an incoming notification. */
  notice: (title: string, message?: string, onPress?: () => void) =>
    show('notice', title, { message, onPress }),
}

const LOOK: Record<Kind, { icon: LucideIcon; tint: string; ms: number }> = {
  success: { icon: CircleCheck, tint: 'text-success', ms: 3000 },
  error: { icon: CircleAlert, tint: 'text-destructive', ms: 5000 },
  notice: { icon: BellRing, tint: 'text-primary', ms: 6000 },
}

const dismiss = () => useToasts.setState({ current: null })

/** Mounted once, in the root layout. */
export function ToastHost() {
  const item = useToasts((s) => s.current)
  const insets = useSafeAreaInsets()

  useEffect(() => {
    if (!item) return
    const timer = setTimeout(dismiss, LOOK[item.kind].ms)
    return () => clearTimeout(timer)
  }, [item])

  if (!item) return null
  const look = LOOK[item.kind]
  return (
    <View
      pointerEvents="box-none"
      className="absolute inset-x-0 top-0 z-50 items-center px-4"
      style={{ paddingTop: insets.top + 8 }}
    >
      <AnimatedView
        key={item.id}
        entering={FadeInUp.duration(220)}
        exiting={FadeOutUp.duration(160)}
        className="w-full max-w-xl"
      >
        <Pressable
          accessibilityRole="alert"
          accessibilityLiveRegion="assertive"
          onPress={() => {
            dismiss()
            item.onPress?.()
          }}
          className="flex-row items-center gap-3 rounded-3xl border border-border bg-card p-4 shadow-lg"
        >
          <Icon as={look.icon} size={24} className={look.tint} />
          <View className="flex-1">
            <Text className="font-semibold">{item.title}</Text>
            {item.message && (
              <Text variant="label" tone="muted" numberOfLines={2} className="font-sans">
                {item.message}
              </Text>
            )}
          </View>
        </Pressable>
      </AnimatedView>
    </View>
  )
}
