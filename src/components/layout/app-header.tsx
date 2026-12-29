import { useRouter } from 'expo-router'
import { ArrowLeft } from 'lucide-react-native'
import type { ReactNode } from 'react'
import { View } from 'react-native'

import { IconButton, Text } from '@/components/ui'

/** Title row of a screen. `back` for pushed screens, `right` for actions. */
export function AppHeader({
  title,
  subtitle,
  back = false,
  left,
  right,
}: {
  title: string
  subtitle?: string
  back?: boolean
  left?: ReactNode
  right?: ReactNode
}) {
  const router = useRouter()
  return (
    <View className="min-h-16 flex-row items-center gap-3 px-5 py-2">
      {back && (
        <IconButton
          icon={ArrowLeft}
          label="Back"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        />
      )}
      {left}
      <View className="flex-1">
        <Text variant="title" numberOfLines={1}>
          {title}
        </Text>
        {subtitle && (
          <Text variant="label" tone="muted" numberOfLines={1} className="font-sans">
            {subtitle}
          </Text>
        )}
      </View>
      {right && <View className="flex-row items-center gap-2">{right}</View>}
    </View>
  )
}
