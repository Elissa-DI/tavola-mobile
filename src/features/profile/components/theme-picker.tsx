import { Check } from 'lucide-react-native'
import { View } from 'react-native'

import { PressableScale } from '@/components/motion/pressable-scale'
import { Icon, Text } from '@/components/ui'
import { cn } from '@/lib/cn'
import { useApp, type ThemeChoice } from '@/store/app.store'

const CHOICES: { value: ThemeChoice; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
]

/** Three small screens to choose from. */
export function ThemePicker() {
  const theme = useApp((s) => s.theme)
  const setTheme = useApp((s) => s.setTheme)
  return (
    <View accessibilityRole="radiogroup" className="flex-row gap-3">
      {CHOICES.map(({ value, label }) => {
        const selected = theme === value
        return (
          <PressableScale
            key={value}
            accessibilityRole="radio"
            accessibilityLabel={`${label} theme`}
            accessibilityState={{ checked: selected }}
            onPress={() => setTheme(value)}
            className={cn(
              'flex-1 gap-2.5 rounded-3xl border-2 bg-card p-2 pb-3',
              selected ? 'border-primary' : 'border-border',
            )}
          >
            <View className="h-20 flex-row overflow-hidden rounded-2xl">
              {value !== 'dark' && <Preview />}
              {value !== 'light' && <Preview dark />}
            </View>
            <View className="flex-row items-center justify-center gap-1.5">
              {selected && <Icon as={Check} size={14} strokeWidth={3} className="text-primary" />}
              <Text variant="label" numberOfLines={1} maxFontSizeMultiplier={1.2}>
                {label}
              </Text>
            </View>
          </PressableScale>
        )
      })}
    </View>
  )
}

/** Fixed colours on purpose: it shows a theme, it does not follow it. */
function Preview({ dark = false }: { dark?: boolean }) {
  const line = dark ? 'bg-white/20' : 'bg-black/10'
  return (
    <View className={cn('flex-1 gap-1.5 p-2.5', dark ? 'bg-neutral-900' : 'bg-stone-100')}>
      <View className={cn('h-6 rounded-lg', dark ? 'bg-emerald-600' : 'bg-emerald-900')} />
      <View className={cn('h-1.5 w-4/5 rounded-full', line)} />
      <View className={cn('h-1.5 w-1/2 rounded-full', line)} />
    </View>
  )
}
