import { useState } from 'react'

import { toast } from '@/components/common'
import { getAccessToken, refreshSession } from '@/config/axios.config'
import { useSession } from '@/store/session.store'

import { accountErrorCode } from '../lib/account-errors'
import { resetTo } from '../lib/reset-to'
import { signInProblem, type Problem } from '../lib/sign-in-problem'
import type { ChangePasswordValues } from '../schemas/auth.schema'
import { useChangePassword } from './use-auth'

/** Changes the password. `forced` is the first sign-in with a temporary one. */
export function usePasswordChange({
  forced,
  onWrongPassword,
  onDone,
}: {
  forced: boolean
  onWrongPassword: () => void
  onDone: () => void
}) {
  const change = useChangePassword()
  const [problem, setProblem] = useState<Problem | null>(null)

  const run = async ({ current_password, new_password }: ChangePasswordValues) => {
    setProblem(null)
    try {
      await change.mutateAsync({ current_password, new_password })
    } catch (error) {
      if (accountErrorCode(error) === 'wrong_password') onWrongPassword()
      else setProblem({ ...signInProblem(error), title: 'Your password was not changed' })
      return
    }

    if (forced && !(await renewSession())) return
    toast.success('Password changed', 'Your other devices were signed out.')
    onDone()
  }

  return { run, problem }
}

/**
 * The token still says "must change password" and the API refuses everything
 * else until it is replaced.
 */
async function renewSession(): Promise<boolean> {
  try {
    await refreshSession(getAccessToken())
  } catch {
    // The password did change, so do not show an error: ask for the new one.
    useSession.getState().clear()
    toast.success('Password changed', 'Sign in with your new password.')
    resetTo('/sign-in')
    return false
  }
  const { permissions, roles, setPrincipal } = useSession.getState()
  setPrincipal({ permissions, roles, mustChangePassword: false })
  return true
}
