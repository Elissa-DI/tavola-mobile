import { Image } from 'expo-image'
import { LinearGradient } from 'expo-linear-gradient'
import { useColorScheme } from 'nativewind'
import { useState } from 'react'
import { View } from 'react-native'

import { Text } from '@/components/ui'
import { cn } from '@/lib/cn'

import { photoUrl } from '../../lib/dish'
import { DISH_PANEL } from '../../lib/panel-colors'

/** The photo of a dish, or its first letter on a soft panel when there is none. */
export function DishPhoto({
  src,
  name,
  off = false,
  className,
}: {
  src: string
  name: string
  off?: boolean
  className?: string
}) {
  const { colorScheme } = useColorScheme()
  const [failed, setFailed] = useState<string>()
  return (
    <View
      aria-hidden
      className={cn('overflow-hidden rounded-3xl bg-muted', off && 'opacity-40', className)}
    >
      {src && failed !== src ? (
        <Image
          source={photoUrl(src)}
          contentFit="cover"
          transition={200}
          onError={() => setFailed(src)}
          style={{ flex: 1 }}
        />
      ) : (
        <LinearGradient
          colors={DISH_PANEL[colorScheme === 'dark' ? 'dark' : 'light']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ flex: 1 }}
        >
          <View className="flex-1 items-center justify-center">
            <Text className="font-display-bold text-3xl leading-10 text-primary/70">
              {name.charAt(0).toUpperCase()}
            </Text>
          </View>
        </LinearGradient>
      )}
    </View>
  )
}
