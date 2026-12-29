import { useEffect, useRef } from 'react'
import { ScrollView, View, type ScrollViewInstance } from 'react-native'

import { Chip } from '@/components/ui'

import type { GuestMenuCategory } from '../interfaces'

/** Chapters of the menu. The chip of the chapter being read stays in view. */
export function CategoryBar({
  categories,
  active,
  onJump,
}: {
  categories: GuestMenuCategory[]
  active: string | null
  onJump: (id: string) => void
}) {
  const scroller = useRef<ScrollViewInstance>(null)
  const places = useRef(new Map<string, number>())
  const current = active ?? categories[0]?.id

  useEffect(() => {
    const x = current ? places.current.get(current) : undefined
    if (x !== undefined) scroller.current?.scrollTo({ x: Math.max(0, x - 20), animated: true })
  }, [current])

  return (
    <View className="h-[68px] justify-center bg-background">
      <ScrollView
        ref={scroller}
        horizontal
        showsHorizontalScrollIndicator={false}
        className="w-full max-w-2xl grow-0 self-center"
        contentContainerClassName="items-center gap-2 px-5"
      >
        {categories.map((category) => (
          <View
            key={category.id}
            onLayout={(event) => places.current.set(category.id, event.nativeEvent.layout.x)}
          >
            <Chip
              label={category.name}
              selected={category.id === current}
              onPress={() => onJump(category.id)}
            />
          </View>
        ))}
      </ScrollView>
    </View>
  )
}
