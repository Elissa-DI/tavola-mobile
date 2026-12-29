import { ArrowRight } from 'lucide-react-native'
import type { ReactNode } from 'react'
import { View } from 'react-native'

import { PressableScale } from '@/components/motion/pressable-scale'
import { Icon, Text } from '@/components/ui'
import { cn } from '@/lib/cn'

/** One of the two big doors on the start screen. */
export function ChoicePanel({
  title,
  body,
  art,
  dark = false,
  onPress,
}: {
  title: string
  body: string
  /** Placed by the caller, may run over the edge. */
  art: ReactNode
  dark?: boolean
  onPress: () => void
}) {
  const ink = dark ? 'text-white' : 'text-champagne-foreground'
  return (
    <PressableScale
      scaleTo={0.975}
      onPress={onPress}
      accessibilityLabel={title}
      accessibilityHint={body}
      className={cn(
        'min-h-[196px] flex-1 justify-between overflow-hidden rounded-4xl p-6',
        dark ? 'bg-ink' : 'bg-champagne',
      )}
    >
      <View pointerEvents="none" className="absolute inset-0">
        {art}
      </View>
      <View className="max-w-[64%] gap-2">
        <Text className={cn('font-display-bold text-[30px] leading-9', ink)}>{title}</Text>
        <Text variant="label" className={cn('font-sans opacity-80', ink)}>
          {body}
        </Text>
      </View>
      <View
        className={cn(
          'mt-4 h-12 w-12 items-center justify-center rounded-full',
          dark ? 'bg-champagne' : 'bg-ink',
        )}
      >
        <Icon
          as={ArrowRight}
          size={22}
          className={dark ? 'text-champagne-foreground' : 'text-white'}
        />
      </View>
    </PressableScale>
  )
}
