import { CircleAlert, ListRestart, PencilLine, Trash2 } from 'lucide-react-native'
import { View } from 'react-native'
import { FadeOutLeft, LinearTransition } from 'react-native-reanimated'

import { AnimatedView } from '@/components/motion/animated'
import { PressableScale } from '@/components/motion/pressable-scale'
import { Button, Icon, Stepper, Text } from '@/components/ui'
import { formatCents } from '@/lib/format'

import type { CartLine, LineProblem } from '../interfaces'
import { extrasOf, lineCents, MAX_QUANTITY } from '../lib/cart-lines'
import { DishPhoto } from './dish-photo'

/** One dish of the order: what, how many, how much. */
export function CartLineRow({
  line,
  problem,
  onEdit,
  onQuantity,
}: {
  line: CartLine
  problem?: LineProblem
  /** Missing while the menu is not known. */
  onEdit?: () => void
  onQuantity: (quantity: number) => void
}) {
  const extras = extrasOf(line)
  return (
    <AnimatedView
      layout={LinearTransition.springify().damping(20)}
      exiting={FadeOutLeft.duration(180)}
      className="gap-3 border-b border-dashed border-border py-5"
    >
      <PressableScale
        scaleTo={0.985}
        disabled={!onEdit}
        onPress={onEdit}
        accessibilityLabel={`Change ${line.name}${extras ? `, ${extras}` : ''}`}
        className="flex-row gap-4"
      >
        <DishPhoto url={line.image_url} className="h-16 w-16 rounded-2xl" />
        <View className="flex-1 gap-0.5">
          <Text className="font-display text-lg leading-6">{line.name}</Text>
          {!!extras && (
            <Text variant="label" tone="muted" className="font-sans">
              {extras}
            </Text>
          )}
          {!!line.notes && (
            <Text variant="label" tone="muted" className="font-sans">
              {`"${line.notes}"`}
            </Text>
          )}
        </View>
        <Text className="font-semibold">{formatCents(lineCents(line), line.currency)}</Text>
      </PressableScale>

      {problem && (
        <View className="gap-3 rounded-2xl bg-destructive/10 p-4">
          <View className="flex-row gap-2">
            <Icon as={CircleAlert} size={18} className="text-destructive" />
            <Text variant="label" className="flex-1" accessibilityLiveRegion="polite">
              {problem.message}
            </Text>
          </View>
          {problem.code === 'choose_again' && onEdit ? (
            <Button
              label="Choose again"
              icon={ListRestart}
              size="sm"
              variant="outline"
              onPress={onEdit}
            />
          ) : (
            <Button
              label="Remove it"
              icon={Trash2}
              size="sm"
              variant="outline"
              onPress={() => onQuantity(0)}
            />
          )}
        </View>
      )}

      <View className="flex-row items-center justify-between">
        {onEdit ? (
          <PressableScale
            onPress={onEdit}
            accessibilityLabel={`Edit ${line.name}`}
            className="h-11 flex-row items-center gap-2 pr-4"
          >
            <Icon as={PencilLine} size={16} className="text-primary" />
            <Text variant="label" tone="primary">
              Edit
            </Text>
          </PressableScale>
        ) : (
          <View />
        )}
        <Stepper
          min={0}
          max={MAX_QUANTITY}
          value={line.quantity}
          onChange={onQuantity}
          label={line.name}
        />
      </View>
    </AnimatedView>
  )
}
