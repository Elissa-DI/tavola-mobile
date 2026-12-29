import type { LucideIcon } from 'lucide-react-native'
import { View } from 'react-native'

import { Button, Icon, Skeleton, Text } from '@/components/ui'

import type { GuestMenuCategory } from '../interfaces'
import { Ornament } from './ornament'

/** The heading of a chapter, centred like on a printed menu. */
export function CategoryTitle({ category }: { category: GuestMenuCategory }) {
  return (
    <View className="w-full max-w-2xl items-center gap-2 self-center px-8 pb-3 pt-8">
      <Text variant="hero" className="text-center text-[32px] leading-10">
        {category.name}
      </Text>
      {!!category.description && (
        <Text tone="muted" className="text-center">
          {category.description}
        </Text>
      )}
      <Ornament className="mt-1" />
    </View>
  )
}

/** Why ordering is off, and what to do about it. */
export function MenuNotice({
  icon,
  text,
  action,
}: {
  icon: LucideIcon
  text: string
  action?: { label: string; icon?: LucideIcon; onPress: () => void }
}) {
  return (
    <View className="w-full max-w-2xl self-center px-5 pt-5">
      <View className="gap-4 rounded-3xl bg-champagne p-5">
        <View className="flex-row gap-3">
          <Icon as={icon} size={22} className="text-champagne-foreground" />
          <Text className="flex-1 text-champagne-foreground">{text}</Text>
        </View>
        {action && <Button {...action} size="md" className="bg-ink" />}
      </View>
    </View>
  )
}

export function MenuSkeleton() {
  return (
    <View className="w-full max-w-2xl gap-8 self-center px-5 pt-5">
      <View className="flex-row gap-2">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-11 w-24 rounded-full" />
        ))}
      </View>
      <Skeleton className="h-10 w-44 self-center" />
      {[0, 1, 2, 3].map((i) => (
        <View key={i} className="flex-row items-center gap-4">
          <View className="flex-1 gap-2.5">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-3.5" />
            <Skeleton className="h-3.5 w-1/2" />
          </View>
          <Skeleton className="h-20 w-20 rounded-3xl" />
        </View>
      ))}
    </View>
  )
}
