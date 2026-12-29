import { Image } from 'expo-image'
import { useState } from 'react'
import { View } from 'react-native'

import { cn } from '@/lib/cn'

import { imageLink } from '../lib/image'

const FILL = { width: '100%', height: '100%' } as const

/** A photo from the venue. Takes no space at all when there is none or it is broken. */
export function DishPhoto({
  url,
  label,
  className,
}: {
  url: string | undefined
  /** Read aloud. Leave out when the dish name is next to it. */
  label?: string
  className?: string
}) {
  const link = imageLink(url)
  const [failed, setFailed] = useState<string | null>(null)
  if (!link || failed === link) return null
  return (
    <View className={cn('overflow-hidden bg-muted', className)}>
      <Image
        source={link}
        style={FILL}
        contentFit="cover"
        transition={250}
        recyclingKey={link}
        accessible={!!label}
        accessibilityLabel={label}
        onError={() => setFailed(link)}
      />
    </View>
  )
}
