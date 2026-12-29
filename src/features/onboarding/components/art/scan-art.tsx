import { useEffect } from 'react'
import { View } from 'react-native'
import {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated'

import { AnimatedView } from '@/components/motion/animated'
import { Text } from '@/components/ui'

import { Layer, type ArtProps } from './layer'
import { Plate } from './plate'
import { Qr } from './qr'

const DISHES = [
  { name: 'Tagliatelle', price: '14' },
  { name: 'Burrata', price: '11' },
  { name: 'Tiramisu', price: '8' },
]

/** The card on the table, and the menu it opens on the phone. */
export function ScanArt({ offset, active }: ArtProps) {
  const beam = useSharedValue(0)
  useEffect(() => {
    if (active)
      beam.set(
        withRepeat(withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.quad) }), -1, true),
      )
    else beam.set(withTiming(0))
  }, [active, beam])
  const sweep = useAnimatedStyle(() => ({ transform: [{ translateY: beam.value * 100 }] }))

  return (
    <>
      <Layer offset={offset} depth={30} turn={10} className="absolute left-[154px] top-3">
        <View className="h-[284px] w-[150px] rotate-6 overflow-hidden rounded-[30px] border-[5px] border-black/80 bg-white">
          <View className="h-[118px] items-center overflow-hidden bg-champagne">
            <View className="-mt-7">
              <Plate size={142} />
            </View>
          </View>
          <View className="gap-3 px-3 pt-3">
            {DISHES.map((dish) => (
              <View key={dish.name} className="gap-1.5 border-b border-black/10 pb-2">
                <View className="flex-row justify-between">
                  <Label className="font-display text-[12px]">{dish.name}</Label>
                  <Label className="font-semibold text-[11px]">{dish.price}</Label>
                </View>
                <View className="h-1.5 w-16 rounded-full bg-black/10" />
              </View>
            ))}
          </View>
        </View>
      </Layer>

      <Layer offset={offset} depth={130} turn={-14} className="absolute left-1 top-[98px]">
        <View className="h-[188px] w-[142px] -rotate-6 items-center rounded-3xl bg-white pt-4 shadow-2xl">
          <View className="h-[108px] w-[108px] items-center justify-center">
            <Qr size={92} />
            <AnimatedView
              style={sweep}
              className="absolute left-0 right-0 top-0.5 h-1 rounded-full bg-destructive"
            />
          </View>
          <Label className="mt-2 font-display-bold text-xl leading-6">Table 4</Label>
          <Label className="font-sans text-[10px] leading-4 opacity-60">Scan for the menu</Label>
        </View>
      </Layer>
    </>
  )
}

/** Text inside a drawing: always dark on paper, and it does not grow. */
function Label({ className, children }: { className: string; children: string }) {
  return (
    <Text allowFontScaling={false} className={`text-ink ${className}`}>
      {children}
    </Text>
  )
}
