import type { BottomTabBarProps } from 'expo-router/js-tabs'
import type { LucideIcon } from 'lucide-react-native'
import { useEffect } from 'react'
import { Pressable, View } from 'react-native'
import { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { AnimatedView } from '@/components/motion/animated'
import { PressableScale } from '@/components/motion/pressable-scale'
import { Icon, Text } from '@/components/ui'
import { cn } from '@/lib/cn'
import { haptics } from '@/lib/haptics'

export interface TabSpec {
  /** The route file name, e.g. "home". */
  name: string
  label: string
  icon: LucideIcon
  /** A raised round button in the middle, for the main action. */
  main?: boolean
  count?: number
}

/** The bottom bar of both portals. Routes that are not in `tabs` stay hidden. */
export function TabBar({
  state,
  emitter,
  navigateToTab,
  tabs,
}: BottomTabBarProps & { tabs: TabSpec[] }) {
  const insets = useSafeAreaInsets()
  const active = state.routes[state.index]?.name

  const go = (name: string) => {
    const route = state.routes.find((r) => r.name === name)
    if (!route) return
    const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true })
    if (name !== active && !event.defaultPrevented) navigateToTab(route.key)
  }

  return (
    <View
      accessibilityRole="tablist"
      className="border-t border-border bg-card"
      style={{ paddingBottom: Math.max(insets.bottom, 10) }}
    >
      <View className="w-full max-w-2xl flex-row self-center px-2 pt-2">
        {tabs.map((tab) =>
          tab.main ? (
            <View key={tab.name} className="flex-1 items-center">
              <PressableScale
                scaleTo={0.9}
                accessibilityLabel={tab.label}
                onPress={() => go(tab.name)}
                className="-mt-7 h-16 w-16 items-center justify-center rounded-full border-4 border-background bg-primary shadow-lg"
              >
                <Icon as={tab.icon} size={28} className="text-primary-foreground" />
              </PressableScale>
            </View>
          ) : (
            <Tab
              key={tab.name}
              tab={tab}
              selected={tab.name === active}
              onPress={() => go(tab.name)}
            />
          ),
        )}
      </View>
    </View>
  )
}

function Tab({ tab, selected, onPress }: { tab: TabSpec; selected: boolean; onPress: () => void }) {
  const glow = useSharedValue(selected ? 1 : 0)
  useEffect(() => {
    glow.set(withSpring(selected ? 1 : 0, { damping: 18, stiffness: 240 }))
  }, [glow, selected])
  const pill = useAnimatedStyle(() => ({
    opacity: glow.value,
    transform: [{ scaleX: 0.6 + glow.value * 0.4 }],
  }))
  const count = tab.count ?? 0

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={count > 0 ? `${tab.label}, ${count}` : tab.label}
      accessibilityState={{ selected }}
      onPress={() => {
        haptics.select()
        onPress()
      }}
      className="h-14 flex-1 items-center justify-center gap-1"
    >
      <View className="h-8 w-14 items-center justify-center">
        <AnimatedView style={pill} className="absolute inset-0 rounded-full bg-primary/10" />
        <Icon
          as={tab.icon}
          size={22}
          className={selected ? 'text-primary' : 'text-muted-foreground'}
        />
        {count > 0 && (
          <View className="absolute right-1 top-0 h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1">
            <Text className="font-bold text-[10px] leading-3 text-destructive-foreground">
              {count > 9 ? '9+' : count}
            </Text>
          </View>
        )}
      </View>
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={1.2}
        className={cn(
          'font-medium text-[11px] leading-4',
          selected ? 'text-primary' : 'text-muted-foreground',
        )}
      >
        {tab.label}
      </Text>
    </Pressable>
  )
}
