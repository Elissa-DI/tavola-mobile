import { focusManager, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useEffect, useState, type ReactNode } from 'react'
import { AppState, Platform } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import { ConfirmProvider, ToastHost } from '@/components/common'
import { statusOf } from '@/lib/api-error'

/** A 4xx is an answer, not a failure worth repeating. */
const retry = (count: number, error: unknown) => {
  const status = statusOf(error)
  return count < 2 && (status === undefined || status >= 500)
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 15_000, retry },
          // Offline, fail with a message instead of loading for ever.
          mutations: { networkMode: 'always' },
        },
      }),
  )

  // Coming back to the app refreshes what is on screen.
  useEffect(() => {
    if (Platform.OS === 'web') return
    const sub = AppState.addEventListener('change', (s) => focusManager.setFocused(s === 'active'))
    return () => sub.remove()
  }, [])

  return (
    <GestureHandlerRootView className="flex-1">
      <SafeAreaProvider>
        <QueryClientProvider client={client}>
          <ConfirmProvider>
            {children}
            <ToastHost />
          </ConfirmProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}
