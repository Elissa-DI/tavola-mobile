import type { LucideIcon } from 'lucide-react-native'

import { PressableScale } from '@/components/motion/pressable-scale'
import { Icon, Text } from '@/components/ui'

/** The second choice on the dark emerald screens. */
export function InkButton({
  label,
  icon,
  onPress,
}: {
  label: string
  icon?: LucideIcon
  onPress: () => void
}) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={label}
      className="h-14 w-full max-w-sm flex-row items-center justify-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-6"
    >
      {icon && <Icon as={icon} size={20} className="text-white" />}
      <Text numberOfLines={1} className="font-semibold text-white">
        {label}
      </Text>
    </PressableScale>
  )
}
