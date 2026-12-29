import { BellRing, Sparkles } from 'lucide-react-native'
import { View } from 'react-native'

import { Enter } from '@/components/motion/enter'
import { Icon, Text } from '@/components/ui'

/** The top of the inbox: how much is new since the last visit. */
export function InboxHero({ fresh, today }: { fresh: number; today: number }) {
  return (
    <Enter className="mb-2 overflow-hidden rounded-4xl bg-ink px-6 py-7">
      <View className="absolute -right-6 -top-4 opacity-10">
        <Icon as={fresh > 0 ? BellRing : Sparkles} size={150} className="text-champagne" />
      </View>
      {fresh > 0 ? (
        <>
          <Text variant="hero" className="text-6xl leading-[68px] text-champagne">
            {fresh > 99 ? '99+' : fresh}
          </Text>
          <Text className="font-display text-xl leading-7 text-white">
            new since your last look
          </Text>
        </>
      ) : (
        <Text variant="hero" className="text-white">
          All caught up
        </Text>
      )}
      <Text variant="label" className="mt-2 font-sans text-white/70">
        {today === 0
          ? 'Nothing came in today yet.'
          : today === 1
            ? 'One message today.'
            : `${today} messages today.`}
      </Text>
    </Enter>
  )
}
