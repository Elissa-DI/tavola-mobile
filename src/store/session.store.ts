import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import type { AuthUser, Venue } from '@/features/auth/interfaces'
import { secureStorage } from '@/lib/secure-storage'

const ACCESS = 'tavola.access'
const REFRESH = 'tavola.refresh'

interface SessionState {
  accessToken: string | null
  refreshToken: string | null
  user: AuthUser | null
  venue: Venue | null
  /** What the person may do, from /auth/me. The server still checks. */
  permissions: string[]
  roles: string[]
  mustChangePassword: boolean
  /** The server ended the session: sign-in explains why the person is there. */
  expired: boolean

  setTokens: (access: string, refresh?: string) => void
  setProfile: (profile: { user?: AuthUser | null; venue?: Venue | null }) => void
  setPrincipal: (principal: {
    permissions: string[]
    roles: string[]
    mustChangePassword: boolean
  }) => void
  clear: (options?: { expired: boolean }) => void
}

const signedOut = {
  accessToken: null,
  refreshToken: null,
  user: null,
  venue: null,
  permissions: [] as string[],
  roles: [] as string[],
  mustChangePassword: false,
}

/** The signed-in staff member. Tokens live in the keychain, the rest does not need to. */
export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      ...signedOut,
      accessToken: secureStorage.get(ACCESS),
      refreshToken: secureStorage.get(REFRESH),
      expired: false,

      setTokens: (access, refresh) => {
        secureStorage.set(ACCESS, access)
        if (refresh) secureStorage.set(REFRESH, refresh)
        set({ accessToken: access, ...(refresh ? { refreshToken: refresh } : {}), expired: false })
      },
      setProfile: (profile) => set(profile),
      setPrincipal: (principal) => set(principal),
      clear: (options) => {
        secureStorage.remove(ACCESS)
        secureStorage.remove(REFRESH)
        set({ ...signedOut, expired: options?.expired ?? false })
      },
    }),
    {
      name: 'tavola.session',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ user, venue, permissions, roles, mustChangePassword }) => ({
        user,
        venue,
        permissions,
        roles,
        mustChangePassword,
      }),
    },
  ),
)

export const useIsSignedIn = () => useSession((s) => s.accessToken !== null)
export const useCan = (permission: string) => useSession((s) => s.permissions.includes(permission))
