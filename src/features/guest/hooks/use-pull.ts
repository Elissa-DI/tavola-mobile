import { useState } from 'react'

/** Pull to refresh. The spinner is for the finger only, not for quiet updates. */
export function usePull(refresh: () => Promise<unknown>) {
  const [refreshing, setRefreshing] = useState(false)
  const onRefresh = () => {
    setRefreshing(true)
    void refresh().finally(() => setRefreshing(false))
  }
  return { refreshing, onRefresh }
}
