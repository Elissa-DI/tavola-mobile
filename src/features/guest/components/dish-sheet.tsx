import { View } from 'react-native'

import { Button, Input, Sheet, Stepper, Text } from '@/components/ui'
import { formatCents } from '@/lib/format'

import { useDishChoice } from '../hooks/use-dish-choice'
import type { CartLine, GuestDish, NewLine } from '../interfaces'
import { lineCents, MAX_QUANTITY, ruleOf } from '../lib/cart-lines'
import { priceOf } from '../lib/menu'
import { allergensOf, dietsOf } from '../lib/menu-tags'
import { DishPhoto } from './dish-photo'
import { OptionGroup } from './option-group'
import { TagList } from './tag-list'

function DishStory({ dish }: { dish: GuestDish }) {
  const diets = dietsOf(dish)
  return (
    <View className="gap-3">
      <DishPhoto
        url={dish.image_url}
        label={dish.name}
        className="mb-2 aspect-[4/3] w-full rounded-4xl"
      />
      <View className="gap-1">
        <Text variant="hero" className="text-[32px] leading-10">
          {dish.name}
        </Text>
        <Text className="font-semibold text-lg text-primary">
          {dish.available ? priceOf(dish) : 'Sold out today'}
        </Text>
      </View>
      {!!dish.description && <Text tone="muted">{dish.description}</Text>}
      {diets.length > 0 && <TagList tags={diets} />}
    </View>
  )
}

function Allergens({ dish }: { dish: GuestDish }) {
  const allergens = allergensOf(dish)
  return (
    <View className="gap-3 rounded-3xl bg-muted p-4">
      <Text className="font-semibold">Allergens</Text>
      {allergens.length > 0 && <TagList tags={allergens} />}
      <Text variant="label" tone="muted" className="font-sans">
        {allergens.length > 0
          ? 'If you have an allergy, tell a member of staff before you order.'
          : 'None are listed for this dish. If you have an allergy, please ask before you order.'}
      </Text>
    </View>
  )
}

/** A dish up close. With `onDone` it can be ordered, otherwise only read. */
export function DishSheet({
  dish,
  open,
  onClose,
  editing,
  onDone,
}: {
  dish: GuestDish
  open: boolean
  onClose: () => void
  /** The cart line whose choices are changed. */
  editing?: CartLine
  onDone?: (line: NewLine) => void
}) {
  const choice = useDishChoice(dish, editing)
  const canOrder = !!onDone && dish.available
  const extra = (cents: number) =>
    cents === 0 ? 'Included' : `${cents > 0 ? '+' : ''}${formatCents(cents, dish.currency)}`

  const done = () => {
    const line = choice.finish()
    if (line) onDone?.(line)
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      footer={
        canOrder ? (
          <>
            {choice.missing && (
              <Text variant="label" tone="destructive" accessibilityLiveRegion="assertive">
                {`Still to pick: ${choice.missing}`}
              </Text>
            )}
            <View className="flex-row items-center gap-3">
              <Stepper
                value={choice.quantity}
                onChange={choice.setQuantity}
                max={MAX_QUANTITY}
                label={dish.name}
              />
              <Button
                className="flex-1 px-3"
                label={`${editing ? 'Update' : 'Add'}  ${formatCents(lineCents(choice.line), dish.currency)}`}
                onPress={done}
              />
            </View>
          </>
        ) : (
          <Button label="Close" variant="outline" onPress={onClose} />
        )
      }
    >
      <View className="gap-8 pb-2">
        <DishStory dish={dish} />
        {choice.sizes.length > 0 && (
          <OptionGroup
            title="Choose a size"
            required
            single
            picked={choice.sizeId ? [choice.sizeId] : []}
            onPick={canOrder ? choice.setSizeId : undefined}
            error={choice.sizeMissing ? 'Pick a size to continue' : undefined}
            options={choice.sizes.map((v) => ({
              id: v.id,
              name: v.name,
              price: formatCents(v.price_cents, dish.currency),
            }))}
          />
        )}
        {choice.groups.map((group) => {
          const rule = ruleOf(group)
          return (
            <OptionGroup
              key={group.id}
              title={group.name}
              rule={rule.text}
              required={rule.min > 0}
              single={rule.max === 1}
              picked={choice.picked}
              full={choice.isFull(group)}
              onPick={canOrder ? (id) => choice.toggle(group, id) : undefined}
              error={choice.isMissing(group) ? rule.text : undefined}
              options={(group.modifiers ?? []).map((m) => ({
                id: m.id,
                name: m.name,
                price: extra(m.price_cents),
              }))}
            />
          )
        })}
        {canOrder && (
          <Input
            label="A note for the kitchen"
            placeholder="No onions, sauce on the side"
            value={choice.notes}
            onChangeText={choice.setNotes}
            maxLength={200}
          />
        )}
        <Allergens dish={dish} />
      </View>
    </Sheet>
  )
}
