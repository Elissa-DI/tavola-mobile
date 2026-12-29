import { CameraView, useCameraPermissions } from 'expo-camera'
import { useEffect, useState } from 'react'
import { AppState, Platform } from 'react-native'

import type { CameraState } from '../components/scan-intro'

/** Whether the scanner can show a picture, and why not. Null while that is found out. */
export function useCameraState() {
  const [permission, request, refresh] = useCameraPermissions()
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    if (Platform.OS === 'web')
      void CameraView.isAvailableAsync()
        .then((there) => setMissing(!there))
        .catch(() => setMissing(true))
  }, [])

  // Somebody may come back from the settings with the camera turned on.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh()
    })
    return () => sub.remove()
  }, [refresh])

  let state: CameraState | 'ready' | null = null
  if (missing) state = 'missing'
  else if (permission)
    state = permission.granted ? 'ready' : permission.canAskAgain ? 'ask' : 'blocked'

  return { state, ask: () => void request().catch(() => setMissing(true)), setMissing }
}
