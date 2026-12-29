import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'

import { queryKeys } from '@/lib/query-keys'
import { useApp } from '@/store/app.store'
import { useSession } from '@/store/session.store'

import { authService } from '../api/auth.service'
import type { AuthResult } from '../interfaces'
import { router } from 'expo-router'
import { useMfaChallenge } from '../store/mfa-challenge.store'

/** Without a connection these fail at once and say so, instead of waiting for one. */
const networkMode = 'always'

export const useLogin = () => useMutation({ mutationFn: authService.login, networkMode })
export const useMfaVerify = () => useMutation({ mutationFn: authService.mfaVerify, networkMode })
export const useForgotPassword = () =>
  useMutation({ mutationFn: authService.forgotPassword, networkMode })
export const useChangePassword = () =>
  useMutation({ mutationFn: authService.changePassword, networkMode })

/**
 * Turns an answer with tokens into a live session and opens the portal. Shared
 * by the password step and the code step.
 */
export function useFinalizeAuth() {
  const queryClient = useQueryClient()
  return useCallback(
    async (result: AuthResult) => {
      if (!result.access_token) throw new Error('Sign-in did not return an access token')
      const principal = await authService.me(result.access_token)

      queryClient.clear() // nothing of the person before may stay on screen
      queryClient.setQueryData(queryKeys.me, principal)
      // All at once: the route guards must never see a session without its rights,
      // or miss that the password has to be changed first.
      const session = useSession.getState()
      session.setProfile({ user: result.user ?? null, venue: result.venue ?? null })
      session.setPrincipal({
        permissions: principal.permissions ?? [],
        roles: principal.roles ?? [],
        mustChangePassword: result.must_change_password ?? principal.must_change_password,
      })
      useApp.getState().setMode('staff')
      session.setTokens(result.access_token, result.refresh_token)
      useMfaChallenge.getState().end()
      router.replace('/') // index knows the way: home, or the forced password change
    },
    [queryClient],
  )
}
