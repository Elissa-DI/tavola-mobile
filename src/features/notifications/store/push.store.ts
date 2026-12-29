import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import type { Audience } from '../lib/channels'

export type Permission = 'unknown' | 'granted' | 'undetermined' | 'denied'

interface PushState {
  /** Whom we explained notifications to. Each is asked once, ever. */
  asked: Partial<Record<Audience, boolean>>
  /** The guest order this phone follows, in case the phone gets a new token. */
  guestOrder: { slug: string; token: string } | null
  permission: Permission
  /** The explanation that is on screen, and who waits for the answer. */
  prompt: { audience: Audience; answer: (yes: boolean) => void } | null
}

export const usePush = create<PushState>()(
  persist((): PushState => ({ asked: {}, guestOrder: null, permission: 'unknown', prompt: null }), {
    name: 'tavola.push',
    storage: createJSONStorage(() => AsyncStorage),
    partialize: ({ asked, guestOrder }) => ({ asked, guestOrder }),
  }),
)

/** Resolves once what was saved on the phone is back in memory. */
export const pushStoreReady = () =>
  new Promise<void>((resolve) => {
    if (usePush.persist.hasHydrated()) return resolve()
    const stop = usePush.persist.onFinishHydration(() => {
      stop()
      resolve()
    })
  })
