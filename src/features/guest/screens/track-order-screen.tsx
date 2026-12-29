import { StatusBar } from 'expo-status-bar'
import { useIsFocused, useLocalSearchParams, useRouter } from 'expo-router'
import { ArrowLeft, SearchX, WifiOff } from 'lucide-react-native'
import { type ReactNode } from 'react'
import { RefreshControl, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { IconButton, Skeleton } from '@/components/ui'
import { statusOf } from '@/lib/api-error'

import { EmptyPlate } from '../components/empty-plate'
import { Tracking } from '../components/tracking'
import { useTrackedOrder } from '../hooks/use-guest-queries'
import { usePull } from '../hooks/use-pull'

export function TrackOrderScreen() {
  const {
    slug = '',
    token = '',
    placed,
  } = useLocalSearchParams<{
    slug: string
    token: string
    placed?: string
  }>()
  const focused = useIsFocused()
  const insets = useSafeAreaInsets()
  const query = useTrackedOrder(slug, token, focused)
  const pull = usePull(query.refetch)
  const router = useRouter()

  if (query.data) {
    return (
      <Frame dark>
        <Tracking
          slug={slug}
          order={query.data}
          stale={query.isError}
          celebrate={placed === '1'}
          refresh={<RefreshControl {...pull} />}
        />
      </Frame>
    )
  }
  if (query.isPending) {
    return (
      <Frame dark>
        <View className="items-center gap-5 bg-ink pb-12 pt-6">
          <Skeleton className="h-64 w-64 rounded-full bg-white/10" />
          <Skeleton className="h-9 w-56 bg-white/10" />
          <Skeleton className="w-44 bg-white/10" />
        </View>
        <View className="gap-4 p-5">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-11" />
          <Skeleton className="h-16" />
        </View>
      </Frame>
    )
  }
  const unknown = statusOf(query.error) === 404
  return (
    <Frame>
      <View className="flex-1 px-5" style={{ paddingBottom: insets.bottom + 16 }}>
        <EmptyPlate
          icon={unknown ? SearchX : WifiOff}
          title={unknown ? 'We cannot find this order' : 'Your order did not load'}
          message={
            unknown
              ? 'The link may be old or incomplete. A member of staff can tell you how your order is doing.'
              : 'Your order is safe. Check your connection and try again.'
          }
          action={
            unknown
              ? { label: 'Go to the start', onPress: () => router.replace('/') }
              : { label: 'Try again', onPress: () => void query.refetch() }
          }
        />
      </View>
    </Frame>
  )
}

/** Back button and safe areas. `dark` when the plate is on top. */
function Frame({ dark = false, children }: { dark?: boolean; children: ReactNode }) {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  return (
    <View className="flex-1 bg-background">
      <StatusBar style={dark ? 'light' : 'auto'} />
      <View className={dark ? 'bg-ink' : ''} style={{ paddingTop: insets.top }}>
        <View className="w-full max-w-2xl self-center px-5 py-2">
          <IconButton
            icon={ArrowLeft}
            label="Back"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            className={dark ? 'border-white/25 bg-white/10' : undefined}
            iconClassName={dark ? 'text-white' : undefined}
          />
        </View>
      </View>
      {children}
    </View>
  )
}
