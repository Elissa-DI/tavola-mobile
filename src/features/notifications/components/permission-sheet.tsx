import type { LucideIcon } from 'lucide-react-native'
import {
  BellRing,
  ConciergeBell,
  CookingPot,
  HandPlatter,
  LockKeyhole,
  Utensils,
} from 'lucide-react-native'
import { useState } from 'react'
import { View } from 'react-native'

import { Button, Icon, Sheet, Text } from '@/components/ui'

import type { Audience } from '../lib/channels'
import { usePush } from '../store/push.store'

interface Pitch {
  title: string
  description: string
  points: { icon: LucideIcon; text: string }[]
  yes: string
}

const PITCH: Record<Audience, Pitch> = {
  staff: {
    title: 'Never miss a table',
    description: 'Turn on notifications, and your phone tells you what happened by its sound.',
    points: [
      { icon: HandPlatter, text: 'Three rising notes when an order is ready to carry' },
      { icon: ConciergeBell, text: 'A doorbell when a table calls you' },
      { icon: LockKeyhole, text: 'It stops the moment you sign out' },
    ],
    yes: 'Turn on notifications',
  },
  guest: {
    title: 'Put your phone away',
    description: 'We let you know how your order is doing, so you can enjoy the company.',
    points: [
      { icon: CookingPot, text: 'When the kitchen starts on it' },
      { icon: Utensils, text: 'When it is on its way to your table' },
    ],
    yes: 'Keep me posted',
  },
}

/** Explains notifications before the phone asks its own, one-time question. */
export function PermissionSheet() {
  const prompt = usePush((s) => s.prompt)
  // Keeps its words while it slides away.
  const [audience, setAudience] = useState<Audience>('staff')
  if (prompt && prompt.audience !== audience) setAudience(prompt.audience)
  const pitch = PITCH[audience]

  const answer = (yes: boolean) => {
    usePush.setState({ prompt: null })
    prompt?.answer(yes)
  }

  return (
    <Sheet
      open={prompt !== null}
      onClose={() => answer(false)}
      footer={
        <>
          <Button label={pitch.yes} icon={BellRing} onPress={() => answer(true)} />
          <Button label="Not now" variant="ghost" onPress={() => answer(false)} />
        </>
      }
    >
      <View className="items-center gap-2 pb-2 pt-3">
        <View className="mb-3 h-24 w-24 items-center justify-center rounded-full bg-champagne/40">
          <View className="h-16 w-16 items-center justify-center rounded-full bg-champagne">
            <Icon as={BellRing} size={30} className="text-champagne-foreground" />
          </View>
        </View>
        <Text variant="title" className="text-center">
          {pitch.title}
        </Text>
        <Text tone="muted" className="max-w-xs text-center">
          {pitch.description}
        </Text>
      </View>
      <View className="gap-4 pb-2 pt-5">
        {pitch.points.map(({ icon, text }) => (
          <View key={text} className="flex-row items-center gap-4">
            <View className="h-11 w-11 items-center justify-center rounded-2xl bg-primary/10">
              <Icon as={icon} size={20} className="text-primary" />
            </View>
            <Text className="flex-1 font-medium">{text}</Text>
          </View>
        ))}
      </View>
    </Sheet>
  )
}
