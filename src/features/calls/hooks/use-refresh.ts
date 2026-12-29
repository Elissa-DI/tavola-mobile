import { useQueryClient, type QueryKey } from '@tanstack/react-query'
import { useFocusEffect } from 'expo-router'
import { useCallback, useState } from 'react'

/** Live updates come from the notifications feature. This covers a dropped connection. */
export const POLL_MS = 30_000

/**
 * Tabs stay mounted, so coming back to one does not load anything by itself.
 * This refreshes what is out of date, and gives the props for pull to refresh.
 * Pass keys that do not change between renders.
 */
export function useRefresh(keys: readonly QueryKey[]) {
  const client = useQueryClient()
  const [refreshing, setRefreshing] = useState(false)

  useFocusEffect(
    useCallback(() => {
      for (const queryKey of keys) {
        void client.refetchQueries({ queryKey, type: 'active', stale: true })
      }
    }, [client, keys]),
  )

  const onRefresh = async () => {
    setRefreshing(true)
    await Promise.all(keys.map((queryKey) => client.refetchQueries({ queryKey, type: 'active' })))
    setRefreshing(false)
  }

  return { refreshing, onRefresh: () => void onRefresh() }
}
