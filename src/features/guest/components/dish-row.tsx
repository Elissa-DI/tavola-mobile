import { LinearGradient } from 'expo-linear-gradient'
import { memo } from 'react'
import { View } from 'react-native'

import { PressableScale } from '@/components/motion/pressable-scale'
import { Text } from '@/components/ui'
import { cn } from '@/lib/cn'

import type { GuestDish } from '../interfaces'
import { priceOf } from '../lib/menu'
import { dietsOf } from '../lib/menu-tags'
import { AddButton } from './add-button'
import { DishPhoto } from './dish-photo'
import { TagList } from './tag-list'

export interface DishRowProps {
  dish: GuestDish
  picked: number
  /** Off when the menu can only be read. */
  canOrder: boolean
  onOpen: (dish: GuestDish) => void
  onAdd: (dish: GuestDish) => void
}

const SHADE = ['transparent', 'rgba(2,28,21,0.88)'] as const
const FILL = { position: 'absolute', left: 0, right: 0, bottom: 0, top: '25%' } as const
const DOTS = '. '.repeat(80)

const labelOf = (dish: GuestDish) =>
  [dish.name, dish.available ? priceOf(dish) : 'sold out', dish.description]
    .filter(Boolean)
    .join(', ')

/** The dots that lead the eye to the price. What does not fit is cut off. */
const Leader = () => (
  <View aria-hidden className="mx-1.5 h-6 min-w-4 flex-1 overflow-hidden">
    <Text maxFontSizeMultiplier={1} className="leading-6 text-muted-foreground/40">
      {DOTS}
    </Text>
  </View>
)

/** A line of the menu, set like a printed one: name, dots, price. */
export const DishRow = memo(function DishRow({
  dish,
  picked,
  canOrder,
  onOpen,
  onAdd,
}: DishRowProps) {
  const off = !dish.available
  const diets = dietsOf(dish)
  const add = canOrder && !off && (
    <AddButton
      dishName={dish.name}
      picked={picked}
      onPress={() => onAdd(dish)}
      className={cn(dish.image_url && 'absolute -bottom-2 -right-2 border-4 border-background')}
    />
  )
  return (
    <View className="w-full max-w-2xl flex-row items-center gap-4 self-center px-5 py-3.5">
      <PressableScale
        scaleTo={0.985}
        onPress={() => onOpen(dish)}
        accessibilityLabel={labelOf(dish)}
        className={cn('min-h-12 flex-1 justify-center gap-1', off && 'opacity-50')}
      >
        <View className="flex-row items-end">
          <Text className={cn('shrink font-display text-lg leading-6', off && 'line-through')}>
            {dish.name}
          </Text>
          <Leader />
          <Text className="shrink-0 font-semibold text-base leading-6">
            {off ? 'Sold out' : priceOf(dish)}
          </Text>
        </View>
        {!!dish.description && (
          <Text variant="label" tone="muted" numberOfLines={2} className="font-sans">
            {dish.description}
          </Text>
        )}
        {diets.length > 0 && (
          <View className="mt-0.5">
            <TagList tags={diets} small />
          </View>
        )}
      </PressableScale>
      {dish.image_url ? (
        <View className={cn(off && 'opacity-40')}>
          <PressableScale scaleTo={0.97} accessible={false} onPress={() => onOpen(dish)}>
            <DishPhoto url={dish.image_url} className="h-24 w-24 rounded-3xl" />
          </PressableScale>
          {add}
        </View>
      ) : (
        add
      )}
    </View>
  )
})

/** The dish that opens a chapter, as a full photo. */
export const FeaturedDish = memo(function FeaturedDish({
  dish,
  picked,
  canOrder,
  onOpen,
  onAdd,
}: DishRowProps) {
  return (
    <View className="w-full max-w-2xl self-center px-5 py-3">
      <PressableScale
        scaleTo={0.985}
        onPress={() => onOpen(dish)}
        accessibilityLabel={labelOf(dish)}
        className="aspect-[4/3] overflow-hidden rounded-4xl bg-ink"
      >
        <DishPhoto url={dish.image_url} className="absolute inset-0" />
        <LinearGradient colors={SHADE} style={FILL} />
        <View className="flex-1 justify-end gap-1 p-5 pr-20">
          <Text className="font-display text-2xl leading-8 text-white">{dish.name}</Text>
          {!!dish.description && (
            <Text variant="label" numberOfLines={2} className="font-sans text-white/80">
              {dish.description}
            </Text>
          )}
          <Text className="mt-1 font-semibold text-champagne">{priceOf(dish)}</Text>
        </View>
      </PressableScale>
      {canOrder && (
        <AddButton
          dishName={dish.name}
          picked={picked}
          onPress={() => onAdd(dish)}
          className="absolute bottom-8 right-10 h-14 w-14"
        />
      )}
    </View>
  )
})
