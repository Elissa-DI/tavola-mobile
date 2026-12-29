import { Play } from 'lucide-react-native'
import { View } from 'react-native'

import { PressableScale } from '@/components/motion/pressable-scale'
import { Icon, Sheet, Text } from '@/components/ui'

import { CHANNELS, type Channel } from '../lib/channels'
import { ring } from '../lib/foreground'

const STAFF = (Object.keys(CHANNELS) as Channel[]).filter((c) => CHANNELS[c].audience === 'staff')

/** Lets people learn which sound means what. */
export function SoundsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Know it by ear"
      description="Each message has its own sound. Tap one to hear it."
    >
      <View className="gap-2 pb-2">
        {STAFF.map((channel) => (
          <PressableScale
            key={channel}
            onPress={() => void ring(channel)}
            accessibilityLabel={`Play ${CHANNELS[channel].name}`}
            className="min-h-16 flex-row items-center gap-4 rounded-3xl bg-card px-4 py-3"
          >
            <View className="h-10 w-10 items-center justify-center rounded-full bg-primary">
              <Icon as={Play} size={16} className="text-primary-foreground" />
            </View>
            <View className="flex-1">
              <Text className="font-medium">{CHANNELS[channel].name}</Text>
              <Text variant="caption" tone="muted">
                {CHANNELS[channel].hint}
              </Text>
            </View>
          </PressableScale>
        ))}
      </View>
    </Sheet>
  )
}
