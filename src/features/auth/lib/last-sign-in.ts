import AsyncStorage from '@react-native-async-storage/async-storage'

const KEY = 'tavola.last-sign-in'

export interface LastSignIn {
  venue_slug: string
  email: string
}

/** Saves typing on the next shift. The password is never kept. */
export async function rememberSignIn({ venue_slug, email }: LastSignIn): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify({ venue_slug, email })).catch(() => undefined)
}

export async function readLastSignIn(): Promise<LastSignIn | null> {
  try {
    const saved = JSON.parse((await AsyncStorage.getItem(KEY)) ?? 'null') as LastSignIn | null
    return saved?.venue_slug && saved.email ? saved : null
  } catch {
    return null
  }
}
