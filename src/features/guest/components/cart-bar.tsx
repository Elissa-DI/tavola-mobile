import { useRouter } from 'expo-router'
import { ArrowRight } from 'lucide-react-native'
import { View } from 'react-native'
import { FadeInDown, FadeOutDown, ZoomIn } from 'react-native-reanimated'

import { AnimatedView } from '@/components/motion/animated'
import { PressableScale } from '@/components/motion/pressable-scale'
import { Icon, Text } from '@/components/ui'
import { formatCents } from '@/lib/format'

import type { CartLine } from '../interfaces'
import { cartCents, cartCount } from '../lib/cart-lines'

/** Floats over the menu once something is picked. */
export function CartBar({ lines }: { lines: CartLine[] }) {
  const router = useRouter()
  if (lines.length === 0) return null
  const count = cartCount(lines)
  const total = formatCents(cartCents(lines), lines[0].currency)
  return (
    <AnimatedView
      entering={FadeInDown.springify().damping(18)}
      exiting={FadeOutDown.duration(160)}
      className="absolute inset-x-0 bottom-4 items-center px-5"
    >
      <PressableScale
        onPress={() => router.navigate('/cart')}
        accessibilityLabel={`See your order, ${count} dishes, ${total}`}
        className="h-16 w-full max-w-xl flex-row items-center gap-3 rounded-full bg-primary pl-3 pr-5 shadow-lg"
      >
        <View className="h-10 w-10 items-center justify-center rounded-full bg-champagne">
          <AnimatedView key={count} entering={ZoomIn.springify().damping(14)}>
            <Text className="font-bold text-champagne-foreground">{count}</Text>
          </AnimatedView>
        </View>
        <Text numberOfLines={1} className="flex-1 font-semibold text-primary-foreground">
          See your order
        </Text>
        <Text className="font-semibold text-primary-foreground">{total}</Text>
        <Icon as={ArrowRight} size={20} className="text-primary-foreground" />
      </PressableScale>
    </AnimatedView>
  )
}
