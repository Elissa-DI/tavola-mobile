import { View } from 'react-native'

import { cn } from '@/lib/cn'

import { Text } from './text'

export function Avatar({ initials, className }: { initials: string; className?: string }) {
  return (
    <View
      className={cn('h-11 w-11 items-center justify-center rounded-full bg-champagne', className)}
    >
      <Text className="font-bold text-sm text-champagne-foreground">{initials}</Text>
    </View>
  )
}
