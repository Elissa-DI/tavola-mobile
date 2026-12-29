import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { queryKeys } from '@/lib/query-keys'
import { useSession } from '@/store/session.store'

import { profileService } from '../api/profile.service'

export const useAccountProfile = () =>
  useQuery({ queryKey: queryKeys.accountProfile, queryFn: profileService.get })

export function useUpdateProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: profileService.update,
    networkMode: 'always', // offline it fails at once and the sheet says so
    onSuccess: (profile) => {
      queryClient.setQueryData(queryKeys.accountProfile, profile)
      // Other screens greet the person by the name in the session.
      useSession.getState().setProfile({ user: profile.user })
    },
  })
}
