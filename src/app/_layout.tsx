import '@/theme/global.css'

import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { colorScheme } from 'nativewind'
import { useEffect, useState } from 'react'

import { AppProviders } from '@/components/app-providers'
import { WelcomeAnimation } from '@/features/onboarding'
import { NotificationsBridge } from '@/features/notifications'
import { useAppFonts } from '@/hooks/use-app-font'
import { useApp } from '@/store/app.store'
import { useIsSignedIn, useSession } from '@/store/session.store'
import { useStoresReady } from '@/store/use-stores-ready'

void SplashScreen.preventAutoHideAsync()

export default function RootLayout() {
  const fontsReady = useAppFonts()
  const storesReady = useStoresReady()
  const [welcomed, setWelcomed] = useState(false)
  const theme = useApp((s) => s.theme)
  useEffect(() => colorScheme.set(theme), [theme])
  if (!fontsReady || !storesReady) return null // the native splash is still up

  return (
    <AppProviders>
      <StatusBar style="auto" />
      <Navigator />
      <NotificationsBridge />
      {!welcomed && <WelcomeAnimation onDone={() => setWelcomed(true)} />}
    </AppProviders>
  )
}

/** A screen whose guard is false does not exist: links to it land on index. */
function Navigator() {
  const onboarded = useApp((s) => s.onboarded)
  const signedIn = useIsSignedIn()
  const mustChange = useSession((s) => s.mustChangePassword)

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" options={{ animation: 'none' }} />
      <Stack.Protected guard={!onboarded} redirectTo="/">
        <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
      </Stack.Protected>
      <Stack.Screen name="start" options={{ animation: 'fade' }} />
      <Stack.Protected guard={!signedIn} redirectTo="/">
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={signedIn} redirectTo="/">
        <Stack.Screen name="change-password" />
      </Stack.Protected>
      <Stack.Protected guard={signedIn && !mustChange} redirectTo="/">
        <Stack.Screen name="(staff)" options={{ animation: 'fade' }} />
      </Stack.Protected>
      <Stack.Screen name="scan" options={{ presentation: 'fullScreenModal' }} />
      <Stack.Screen name="(guest)" options={{ animation: 'fade' }} />
      <Stack.Screen name="track/[slug]/[token]" />
      <Stack.Screen name="v/[slug]/index" />
      <Stack.Screen name="v/[slug]/t/[code]" />
    </Stack>
  )
}
