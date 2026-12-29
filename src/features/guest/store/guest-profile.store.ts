import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

/** The last call for a waiter, so closing the app does not reset the pause. */
export interface CallRecord {
  /** Which table called: `slug/code`. */
  place: string
  /** Until when another call is held back. */
  until: number
  seconds: number
  /** The server's answer, or null when it asked us to slow down. */
  outcome: { waiter_notified: boolean; message: string } | null
}

/** Small things the phone remembers about its guest. */
export const useGuestProfile = create<{
  name: string
  call: CallRecord | null
  setName: (name: string) => void
  setCall: (call: CallRecord) => void
}>()(
  persist(
    (set) => ({
      name: '',
      call: null,
      setName: (name) => set({ name }),
      setCall: (call) => set({ call }),
    }),
    { name: 'tavola.guest-profile', storage: createJSONStorage(() => AsyncStorage) },
  ),
)
