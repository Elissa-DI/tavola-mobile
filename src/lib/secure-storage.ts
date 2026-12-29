import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'

/** The phone's keychain. The browser preview has none, so it uses localStorage. */
const web = Platform.OS === 'web'

export const secureStorage = {
  get: (key: string): string | null =>
    web ? (globalThis.localStorage?.getItem(key) ?? null) : SecureStore.getItem(key),
  set: (key: string, value: string) =>
    web ? globalThis.localStorage?.setItem(key, value) : SecureStore.setItem(key, value),
  remove: (key: string) => {
    if (web) globalThis.localStorage?.removeItem(key)
    else void SecureStore.deleteItemAsync(key).catch(() => undefined)
  },
}
