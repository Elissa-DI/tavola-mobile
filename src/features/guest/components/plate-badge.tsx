import type { ReactNode } from 'react'
import { useWindowDimensions, View } from 'react-native'

import { PlateArt } from './plate-art'

/** Something in the middle of a plate. The plate gives way on short phones. */
export function PlateBadge({ children }: { children: ReactNode }) {
  const { height } = useWindowDimensions()
  const size = height < 720 ? 160 : 240
  return (
    <View className="items-center justify-center" style={{ width: size, height: size }}>
      <View className="absolute inset-0 opacity-70">
        <PlateArt size={size} />
      </View>
      {children}
    </View>
  )
}
