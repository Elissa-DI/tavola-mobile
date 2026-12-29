import { BellOff, Volume2 } from 'lucide-react-native'
import { useCallback, useMemo, useState } from 'react'
import { FlatList, RefreshControl, View } from 'react-native'

import { EmptyState, ErrorState } from '@/components/common'
import { AppHeader, Screen } from '@/components/layout'
import { Enter } from '@/components/motion/enter'
import { IconButton, Skeleton, Text } from '@/components/ui'

import { InboxHero } from '../components/inbox-hero'
import { NotificationRow } from '../components/notification-row'
import { PushCard } from '../components/push-card'
import { SoundsSheet } from '../components/sounds-sheet'
import { useNotifications } from '../hooks/use-notifications'
import { newsOf } from '../hooks/use-live-updates'
import { useOpenNews } from '../hooks/use-open-news'
import { useSeenOnOpen } from '../hooks/use-seen-on-open'
import type { NotificationItem } from '../interfaces'
import { byDay, type InboxRow } from '../lib/by-day'
import { pushReady } from '../lib/push'
import { usePush } from '../store/push.store'

export function NotificationsScreen() {
  const { data, error, isLoading, refetch } = useNotifications()
  const fresh = useSeenOnOpen(data)
  const openNews = useOpenNews()
  const canRing = usePush((s) => pushReady && s.permission === 'granted')
  const [sounds, setSounds] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  const rows = useMemo(() => byDay(data ?? []), [data])
  const today = useMemo(() => {
    const day = new Date().toDateString()
    return (data ?? []).filter((n) => new Date(n.created_at).toDateString() === day).length
  }, [data])

  const open = useCallback((item: NotificationItem) => openNews(newsOf(item)), [openNews])
  const refresh = async () => {
    setRefreshing(true)
    await refetch()
    setRefreshing(false)
  }

  const renderRow = useCallback(
    ({ item: row, index }: { item: InboxRow; index: number }) => {
      if (row.type === 'day') {
        return (
          <Text variant="heading" accessibilityRole="header" className="px-1 pb-3 pt-6">
            {row.label}
          </Text>
        )
      }
      const line = <NotificationRow item={row.item} fresh={fresh.has(row.key)} onOpen={open} />
      return index < 8 ? <Enter index={index}>{line}</Enter> : line
    },
    [fresh, open],
  )

  return (
    <Screen
      scroll={false}
      className="px-0"
      header={
        <AppHeader
          back
          title="Notifications"
          right={
            canRing && (
              <IconButton icon={Volume2} label="Hear the sounds" onPress={() => setSounds(true)} />
            )
          }
        />
      }
    >
      <FlatList
        data={rows}
        keyExtractor={(row) => row.key}
        renderItem={renderRow}
        contentContainerClassName="px-5 pb-12 pt-2"
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} />}
        ListHeaderComponent={
          <>
            {data && data.length > 0 && <InboxHero fresh={fresh.size} today={today} />}
            <PushCard />
          </>
        }
        ListEmptyComponent={
          isLoading ? (
            <Placeholder />
          ) : error ? (
            <ErrorState error={error} onRetry={() => void refetch()} />
          ) : (
            <EmptyState
              icon={BellOff}
              title="Nice and quiet"
              message="Orders to carry, table calls and changes to your shifts show up here."
            />
          )
        }
      />
      <SoundsSheet open={sounds} onClose={() => setSounds(false)} />
    </Screen>
  )
}

function Placeholder() {
  return (
    <View>
      <Skeleton className="mb-8 h-40 rounded-4xl" />
      {[0, 1, 2, 3].map((i) => (
        <View key={i} className="mb-2 flex-row gap-4 p-4">
          <Skeleton className="h-12 w-12" />
          <View className="flex-1 gap-2 pt-1">
            <Skeleton className="w-2/3" />
            <Skeleton className="w-full" />
          </View>
        </View>
      ))}
    </View>
  )
}
