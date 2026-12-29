import * as Crypto from 'expo-crypto'

import { secureStorage } from '@/lib/secure-storage'

const KEY = 'tavola.device-fp'

/**
 * A random id of this installation. The API counts failed sign-ins per phone
 * with it. It says nothing about the person.
 */
export function getDeviceFingerprint(): string {
  const saved = secureStorage.get(KEY)
  if (saved) return saved
  const fresh = Crypto.randomUUID()
  secureStorage.set(KEY, fresh)
  return fresh
}
