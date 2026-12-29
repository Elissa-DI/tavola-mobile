import { Redirect } from 'expo-router'

import { useGuestTable } from '@/features/guest'
import { useApp } from '@/store/app.store'
import { useIsSignedIn, useSession } from '@/store/session.store'

/** Sends everybody to the right place when the app opens. */
export default function Index() {
  const { onboarded, mode } = useApp()
  const signedIn = useIsSignedIn()
  const mustChange = useSession((s) => s.mustChangePassword)
  const atTable = useGuestTable((s) => s.venue !== null)

  if (!onboarded) return <Redirect href="/onboarding" />
  if (signedIn && mode !== 'guest')
    return <Redirect href={mustChange ? '/change-password' : '/home'} />
  if (mode === 'staff') return <Redirect href="/sign-in" />
  if (mode === 'guest' && atTable) return <Redirect href="/menu" />
  return <Redirect href="/start" />
}
