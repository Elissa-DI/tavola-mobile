import { BellOff, BellRing, Settings } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { Linking, Platform, View } from 'react-native'

import { toast } from '@/components/common'
import { Button, Icon, Text } from '@/components/ui'

import { pushReady, readPermission, turnOnStaffPush } from '../lib/push'
import { usePush } from '../store/push.store'

/** In the inbox while this phone gets no push. Disappears once it does. */
export function PushCard() {
  const permission = usePush((s) => s.permission)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (pushReady) readPermission().catch(() => undefined)
  }, [])

  if (!pushReady) {
    return (
      <View className="mb-2 flex-row items-center gap-3 px-2 py-3">
        <Icon as={BellOff} size={16} className="text-muted-foreground" />
        <Text variant="caption" tone="muted" className="flex-1">
          {Platform.OS === 'web'
            ? 'Push notifications work in the app on a phone.'
            : 'Push is not set up in this version of the app. News arrives while it is open.'}
        </Text>
      </View>
    )
  }
  if (permission === 'granted' || permission === 'unknown') return null

  const refused = permission === 'denied'
  const turnOn = async () => {
    setBusy(true)
    try {
      if (await turnOnStaffPush()) toast.success('Notifications are on')
    } catch {
      toast.error('That did not work', 'Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <View className="mb-2 gap-4 rounded-4xl bg-champagne p-5">
      <View className="gap-1">
        <Text variant="heading" className="text-champagne-foreground">
          Hear it with the app closed
        </Text>
        <Text variant="label" className="font-sans text-champagne-foreground/80">
          {refused
            ? 'Notifications are switched off for Tavola in your phone settings.'
            : 'Get a sound and a message when an order is ready or a table calls.'}
        </Text>
      </View>
      <Button
        size="md"
        label={refused ? 'Open settings' : 'Turn on notifications'}
        icon={refused ? Settings : BellRing}
        loading={busy}
        onPress={() => (refused ? void Linking.openSettings() : void turnOn())}
      />
    </View>
  )
}
