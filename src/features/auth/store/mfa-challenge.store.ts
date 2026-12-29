import { create } from 'zustand'

/**
 * The proof that the password was right, between the two steps of a sign-in.
 * Only in memory: it must not end up in a link, a log or on the disk.
 */
export const useMfaChallenge = create<{
  token: string | null
  begin: (token: string) => void
  end: () => void
}>()((set) => ({
  token: null,
  begin: (token) => set({ token }),
  end: () => set({ token: null }),
}))
