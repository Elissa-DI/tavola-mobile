import type { ReactNode } from 'react'
import { View } from 'react-native'

/** The main action of a tab. The tab bar below it already clears the home indicator. */
export function BottomBar({ children }: { children: ReactNode }) {
  return (
    <View className="border-t border-border bg-background">
      <View className="w-full max-w-2xl gap-3 self-center px-5 py-3">{children}</View>
    </View>
  )
}
