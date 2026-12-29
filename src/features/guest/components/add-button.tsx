import { Plus } from 'lucide-react-native'
import { ZoomIn } from 'react-native-reanimated'

import { AnimatedView } from '@/components/motion/animated'
import { PressableScale } from '@/components/motion/pressable-scale'
import { Icon, Text } from '@/components/ui'
import { cn } from '@/lib/cn'

/** Adds one, and shows how many of the dish are in the cart already. */
export function AddButton({
  dishName,
  picked,
  onPress,
  className,
}: {
  dishName: string
  picked: number
  onPress: () => void
  className?: string
}) {
  return (
    <PressableScale
      hitSlop={6}
      scaleTo={0.85}
      onPress={onPress}
      accessibilityLabel={
        picked > 0 ? `Add ${dishName}, ${picked} in your cart` : `Add ${dishName}`
      }
      className={cn(
        'h-11 w-11 items-center justify-center rounded-full',
        picked > 0 ? 'bg-primary' : 'bg-champagne',
        className,
      )}
    >
      {picked > 0 ? (
        <AnimatedView key={picked} entering={ZoomIn.springify().damping(14)}>
          <Text className="font-bold text-base text-primary-foreground">{picked}</Text>
        </AnimatedView>
      ) : (
        <Icon as={Plus} size={20} className="text-champagne-foreground" />
      )}
    </PressableScale>
  )
}
