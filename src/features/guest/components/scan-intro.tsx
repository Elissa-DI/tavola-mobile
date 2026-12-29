import { Camera, ScanQrCode, Settings, VideoOff } from 'lucide-react-native'
import { Linking, Platform, ScrollView } from 'react-native'

import { Enter } from '@/components/motion/enter'
import { Button, Icon, Text } from '@/components/ui'

import { PlateBadge } from './plate-badge'

/** ask: before the system question. blocked: only the settings can help. */
export type CameraState = 'ask' | 'blocked' | 'missing'

const COPY = {
  ask: {
    icon: ScanQrCode,
    title: 'Your table has a code',
    text: 'Point your camera at it to open the menu and order. We only read the code, no photos are taken.',
  },
  blocked: {
    icon: VideoOff,
    title: 'The camera is off for Tavola',
    text: 'Turn it on in the settings of your phone, or type the code printed on the table card.',
  },
  missing: {
    icon: VideoOff,
    title: 'No camera here',
    text: 'Type the code printed on the table card instead.',
  },
} as const

/** What the scanner shows while there is no camera picture. */
export function ScanIntro({ state, onAllow }: { state: CameraState; onAllow: () => void }) {
  const { icon, title, text } = COPY[state]
  return (
    <ScrollView
      className="flex-1"
      contentContainerClassName="flex-grow justify-center"
      showsVerticalScrollIndicator={false}
    >
      <Enter className="items-center px-6 py-6">
        <PlateBadge>
          <Icon as={icon} size={68} strokeWidth={1.2} className="text-champagne" />
        </PlateBadge>
        <Text variant="hero" className="mt-8 text-center text-[32px] leading-10 text-white">
          {title}
        </Text>
        <Text className="mt-3 max-w-sm text-center text-white/75">{text}</Text>
        {state === 'ask' && (
          <Button
            label="Use the camera"
            icon={Camera}
            variant="champagne"
            className="mt-8 w-full max-w-sm"
            onPress={onAllow}
          />
        )}
        {state === 'blocked' && Platform.OS !== 'web' && (
          <Button
            label="Open settings"
            icon={Settings}
            variant="champagne"
            className="mt-8 w-full max-w-sm"
            onPress={() => void Linking.openSettings()}
          />
        )}
      </Enter>
    </ScrollView>
  )
}
