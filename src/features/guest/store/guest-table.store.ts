import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export interface GuestVenue {
  slug: string
  name: string
  /** Without a table the menu can only be read. */
  table: { code: string; label: string } | null
}

/** Where the guest is sitting, from the QR code they scanned. */
export const useGuestTable = create<{
  venue: GuestVenue | null
  sit: (venue: GuestVenue) => void
  leave: () => void
}>()(
  persist(
    (set) => ({ venue: null, sit: (venue) => set({ venue }), leave: () => set({ venue: null }) }),
    { name: 'tavola.guest-table', storage: createJSONStorage(() => AsyncStorage) },
  ),
)
