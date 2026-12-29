import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export type AppMode = 'guest' | 'staff'
export type ThemeChoice = 'system' | 'light' | 'dark'

interface AppState {
  /** The three introduction screens are shown once. */
  onboarded: boolean
  /** What the person came for last time, so the app opens there. */
  mode: AppMode | null
  theme: ThemeChoice
  finishOnboarding: () => void
  setMode: (mode: AppMode | null) => void
  setTheme: (theme: ThemeChoice) => void
}

export const useApp = create<AppState>()(
  persist(
    (set) => ({
      onboarded: false,
      mode: null,
      theme: 'system',
      finishOnboarding: () => set({ onboarded: true }),
      setMode: (mode) => set({ mode }),
      setTheme: (theme) => set({ theme }),
    }),
    { name: 'tavola.app', storage: createJSONStorage(() => AsyncStorage) },
  ),
)
