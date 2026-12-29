import type { LucideIcon } from 'lucide-react-native'
import type { ReactNode } from 'react'
import { Pressable, View } from 'react-native'

import { Icon, Skeleton, Text } from '@/components/ui'
import { getApiErrorMessage } from '@/lib/api-error'

interface QueryState {
  isLoading: boolean
  isError: boolean
  data: unknown
  error: unknown
  refetch: () => unknown
}

/** A part of Home with its own loading, empty and failed looks. */
export function Section({
  title,
  count,
  action,
  query,
  empty,
  children,
}: {
  title: string
  count: number
  action?: { label: string; onPress: () => void }
  query: QueryState
  empty: { icon: LucideIcon; title: string; message: string }
  children: ReactNode
}) {
  return (
    <View className="mt-8">
      <View className="mb-3 min-h-11 flex-row items-center gap-3">
        <Text variant="title">{title}</Text>
        {count > 0 && (
          <View className="h-7 min-w-7 items-center justify-center rounded-full bg-primary px-2">
            <Text className="font-bold text-sm text-primary-foreground">{count}</Text>
          </View>
        )}
        {action && (
          <Pressable
            hitSlop={10}
            accessibilityRole="button"
            onPress={action.onPress}
            className="ml-auto min-h-11 justify-center"
          >
            <Text variant="label" tone="primary">
              {action.label}
            </Text>
          </Pressable>
        )}
      </View>
      {query.isLoading ? (
        <Skeleton className="h-44 rounded-4xl" />
      ) : query.isError && query.data === undefined ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => void query.refetch()}
          className="gap-1 rounded-3xl border border-destructive/30 bg-destructive/10 p-5"
        >
          <Text className="font-semibold">That did not load</Text>
          <Text variant="label" tone="muted" className="font-sans">
            {getApiErrorMessage(query.error, 'Check your connection.')} Tap to try again.
          </Text>
        </Pressable>
      ) : count === 0 ? (
        <View className="flex-row items-center gap-4 rounded-3xl border border-dashed border-border p-5">
          <View className="h-12 w-12 items-center justify-center rounded-full bg-champagne">
            <Icon as={empty.icon} size={22} className="text-champagne-foreground" />
          </View>
          <View className="flex-1">
            <Text className="font-semibold">{empty.title}</Text>
            <Text variant="label" tone="muted" className="font-sans">
              {empty.message}
            </Text>
          </View>
        </View>
      ) : (
        children
      )}
    </View>
  )
}
