import { ShoppingBag } from 'lucide-react-native'
import { useState } from 'react'
import { View } from 'react-native'

import { Button, Input, Sheet, Stepper, Text } from '@/components/ui'
import { formatCents } from '@/lib/format'
import { haptics } from '@/lib/haptics'

import type { DraftLine, MenuItem, MenuModifierGroup } from '../../interfaces'
import { groupsOf, lineCents, MAX_QUANTITY, NOTE_MAX, plainLine, ruleOf } from '../../lib/dish'
import { DishPhoto } from './dish-photo'
import { OptionRow } from './option-row'

/** Size, options, note and quantity of one dish. Key it by dish and line. */
export function DishSheet({
  dish,
  line: editing,
  open,
  onClose,
  onDone,
}: {
  dish: MenuItem
  /** Set when a line that is already in the order is changed. */
  line?: DraftLine
  open: boolean
  onClose: () => void
  onDone: (line: DraftLine) => void
}) {
  const variants = dish.variants ?? []
  const groups = groupsOf(dish)
  const known = new Set(groups.flatMap((g) => g.modifiers ?? []).map((m) => m.id))
  const [variantId, setVariantId] = useState(editing?.variant_id)
  // Options can be gone since they were picked; those have to be chosen again.
  const [picked, setPicked] = useState(() =>
    (editing?.modifiers ?? []).map((m) => m.id).filter((id) => known.has(id)),
  )
  const [quantity, setQuantity] = useState(editing?.quantity ?? 1)
  const [notes, setNotes] = useState(editing?.notes ?? '')
  const [tried, setTried] = useState(false)

  const money = (cents: number) => formatCents(cents, dish.currency)
  const variant = variants.find((v) => v.id === variantId)
  const line: DraftLine = {
    ...plainLine(dish),
    variant_id: variant?.id,
    variant_name: variant?.name,
    unit_price_cents: variant?.price_cents ?? dish.price_cents,
    modifiers: groups
      .flatMap((g) => g.modifiers ?? [])
      .filter((m) => picked.includes(m.id))
      .map(({ id, name, price_cents }) => ({ id, name, price_cents })),
    quantity,
    notes: notes.trim(),
  }
  const idsOf = (g: MenuModifierGroup) => (g.modifiers ?? []).map((m) => m.id)
  const tooFew = (g: MenuModifierGroup) =>
    idsOf(g).filter((id) => picked.includes(id)).length < ruleOf(g).min

  const toggle = (group: MenuModifierGroup, id: string) => {
    const inGroup = idsOf(group)
    if (picked.includes(id)) return setPicked(picked.filter((x) => x !== id))
    // Pick-one groups swap; a full group does not take more.
    if (group.max_select === 1) {
      return setPicked([...picked.filter((x) => !inGroup.includes(x)), id])
    }
    const full =
      group.max_select > 0 && picked.filter((x) => inGroup.includes(x)).length >= group.max_select
    if (full) return haptics.error()
    setPicked([...picked, id])
  }

  const submit = () => {
    if (!groups.some(tooFew)) return onDone(line)
    haptics.error()
    setTried(true)
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      footer={
        <>
          {tried && groups.some(tooFew) && (
            <Text variant="label" tone="destructive" accessibilityLiveRegion="polite">
              Still to choose:{' '}
              {groups
                .filter(tooFew)
                .map((g) => g.name)
                .join(', ')}
            </Text>
          )}
          <View className="flex-row items-center gap-3">
            <Stepper value={quantity} max={MAX_QUANTITY} onChange={setQuantity} label={dish.name} />
            <Button
              label={`${editing ? 'Update' : 'Add'}  ${money(lineCents(line))}`}
              icon={ShoppingBag}
              onPress={submit}
              className="flex-1 px-3"
            />
          </View>
        </>
      }
    >
      <View className="gap-6 pb-2">
        {dish.image_url !== '' && (
          <DishPhoto src={dish.image_url} name={dish.name} className="h-48 rounded-4xl" />
        )}
        <View className="gap-1">
          <Text className="font-display-bold text-3xl leading-10">{dish.name}</Text>
          {dish.description !== '' && <Text tone="muted">{dish.description}</Text>}
          {(dish.allergens ?? []).length > 0 && (
            <Text variant="label" className="mt-1 text-warning">
              Contains {(dish.allergens ?? []).join(', ').replaceAll('_', ' ')}
            </Text>
          )}
        </View>

        {variants.length > 0 && (
          <View className="gap-2" accessibilityRole="radiogroup">
            <Text variant="heading" className="mb-1">
              Choose one
            </Text>
            {/* Staff may sell the dish at its base price, as on the web. */}
            <OptionRow
              single
              on={!variant}
              name="Standard"
              price={money(dish.price_cents)}
              onSelect={() => setVariantId(undefined)}
            />
            {variants.map((v) => (
              <OptionRow
                key={v.id}
                single
                on={v.id === variant?.id}
                name={v.name}
                price={money(v.price_cents)}
                onSelect={() => setVariantId(v.id)}
              />
            ))}
          </View>
        )}

        {groups.map((group) => {
          const missing = tried && tooFew(group)
          return (
            <View key={group.id} className="gap-2">
              <View className="mb-1">
                <Text variant="heading">{group.name}</Text>
                <Text variant="label" tone={missing ? 'destructive' : 'muted'}>
                  {ruleOf(group).text}
                </Text>
              </View>
              {(group.modifiers ?? []).map((m) => (
                <OptionRow
                  key={m.id}
                  single={group.max_select === 1}
                  on={picked.includes(m.id)}
                  name={m.name}
                  price={
                    m.price_cents === 0
                      ? 'No extra charge'
                      : `${m.price_cents > 0 ? '+' : ''}${money(m.price_cents)}`
                  }
                  onSelect={() => toggle(group, m.id)}
                />
              ))}
            </View>
          )
        })}

        <Input
          label="Note for the kitchen"
          value={notes}
          onChangeText={setNotes}
          maxLength={NOTE_MAX}
          placeholder="No onions, nut allergy"
        />
      </View>
    </Sheet>
  )
}
