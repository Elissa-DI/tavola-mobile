import { Ban, SlidersHorizontal } from 'lucide-react-native'
import { useState } from 'react'
import { View } from 'react-native'

import { Button, Chip, IconButton, Sheet, Text } from '@/components/ui'

import { softShadow } from '@/lib/shadow'

import type { MenuFilters } from '../lib/menu'
import type { MenuTag } from '../lib/menu-tags'

const flip = (keys: string[], key: string) =>
  keys.includes(key) ? keys.filter((k) => k !== key) : [...keys, key]

function Choices(props: {
  title: string
  hint: string
  tags: MenuTag[]
  selected: string[]
  /** Chosen tags take dishes away. */
  excludes?: boolean
  onChange: (keys: string[]) => void
}) {
  if (props.tags.length === 0) return null
  return (
    <View className="gap-3">
      <View>
        <Text variant="heading">{props.title}</Text>
        <Text variant="label" tone="muted" className="font-sans">
          {props.hint}
        </Text>
      </View>
      <View className="flex-row flex-wrap gap-2">
        {props.tags.map((tag) => {
          const on = props.selected.includes(tag.key)
          return (
            <Chip
              key={tag.key}
              label={tag.label}
              icon={on && props.excludes ? Ban : tag.icon}
              selected={on}
              onPress={() => props.onChange(flip(props.selected, tag.key))}
            />
          )
        })}
      </View>
    </View>
  )
}

/** The button next to the search, and the diets and allergens behind it. */
export function MenuFilter({
  filters,
  onChange,
  diets,
  allergens,
  matches,
}: {
  filters: MenuFilters
  onChange: (filters: MenuFilters) => void
  diets: MenuTag[]
  allergens: MenuTag[]
  matches: number
}) {
  const [open, setOpen] = useState(false)
  const active = filters.diets.length + filters.avoid.length
  if (diets.length + allergens.length === 0) return null
  return (
    <>
      <IconButton
        icon={SlidersHorizontal}
        label={active > 0 ? `Diets and allergens, ${active} chosen` : 'Diets and allergens'}
        onPress={() => setOpen(true)}
        className={active > 0 ? 'h-14 w-14 border-primary bg-primary' : 'h-14 w-14'}
        style={active === 0 && softShadow}
        iconClassName={active > 0 ? 'text-primary-foreground' : undefined}
      />
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="What suits you?"
        footer={
          <>
            <Button
              label={matches === 1 ? 'Show 1 dish' : `Show ${matches} dishes`}
              onPress={() => setOpen(false)}
            />
            {active > 0 && (
              <Button
                label="Clear"
                variant="ghost"
                size="md"
                onPress={() => onChange({ ...filters, diets: [], avoid: [] })}
              />
            )}
          </>
        }
      >
        <View className="gap-7 pb-2">
          <Choices
            title="Show only"
            hint="Dishes that are all of these"
            tags={diets}
            selected={filters.diets}
            onChange={(keys) => onChange({ ...filters, diets: keys })}
          />
          <Choices
            title="Leave out"
            hint="Hides dishes that list these allergens"
            excludes
            tags={allergens}
            selected={filters.avoid}
            onChange={(keys) => onChange({ ...filters, avoid: keys })}
          />
          <Text variant="label" tone="muted" className="font-sans">
            Not every dish lists its allergens. If you have an allergy, please tell a member of
            staff before you order.
          </Text>
        </View>
      </Sheet>
    </>
  )
}
