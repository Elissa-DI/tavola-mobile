import { useQueryClient } from '@tanstack/react-query'
import { LogOut } from 'lucide-react-native'
import { useCallback } from 'react'

import { useConfirm } from '@/components/common'
import { unregisterStaffPush } from '@/features/notifications'
import { useApp } from '@/store/app.store'
import { useSession } from '@/store/session.store'

import { authService } from '../api/auth.service'
import { router } from 'expo-router'

/** A bad connection must not keep somebody signed in on a shared phone. */
const PATIENCE_MS = 4000

const quietly = (work: () => Promise<unknown>) =>
  Promise.race([
    Promise.resolve()
      .then(work)
      .catch(() => undefined),
    new Promise((resolve) => setTimeout(resolve, PATIENCE_MS)),
  ])

/** Asks first. Resolves to false when the person stays. */
export function useSignOut() {
  const confirm = useConfirm()
  const queryClient = useQueryClient()

  return useCallback(async (): Promise<boolean> => {
    const sure = await confirm({
      title: 'Sign out?',
      description: 'This phone stops getting alerts about orders and calls.',
      confirmLabel: 'Sign out',
      cancelLabel: 'Stay signed in',
      tone: 'destructive',
      icon: LogOut,
    })
    if (!sure) return false

    await quietly(unregisterStaffPush) // needs the session, so before the logout
    await quietly(authService.logout)
    useApp.getState().setMode(null)
    useSession.getState().clear()
    queryClient.clear()
    router.replace('/start') // the staff screens left the stack with the session
    return true
  }, [confirm, queryClient])
}
