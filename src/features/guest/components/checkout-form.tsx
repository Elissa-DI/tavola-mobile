import { Phone, UserRound, UtensilsCrossed, Zap } from 'lucide-react-native'
import { Controller, type UseFormReturn } from 'react-hook-form'
import { View } from 'react-native'

import { PressableScale } from '@/components/motion/pressable-scale'
import { Icon, Input, Text } from '@/components/ui'
import { cn } from '@/lib/cn'

import type { CheckoutValues } from '../schemas/checkout.schema'

const DRINKS = [
  { value: 'immediate', label: 'Right away', hint: 'As soon as they are poured', icon: Zap },
  {
    value: 'with_order',
    label: 'With the food',
    hint: 'Everything arrives together',
    icon: UtensilsCrossed,
  },
] as const

function DrinksChoice({
  value,
  onChange,
}: {
  value: CheckoutValues['drinks_timing']
  onChange: (value: CheckoutValues['drinks_timing']) => void
}) {
  return (
    <View className="gap-3">
      <Text className="font-display text-lg leading-6">Any drinks? When should they come?</Text>
      <View accessibilityRole="radiogroup" className="flex-row gap-3">
        {DRINKS.map((option) => {
          const on = option.value === value
          return (
            <PressableScale
              key={option.value}
              onPress={() => onChange(option.value)}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={`${option.label}. ${option.hint}`}
              className={cn(
                'flex-1 gap-1 rounded-3xl border p-4',
                on ? 'border-primary bg-primary/10' : 'border-border bg-card',
              )}
            >
              <Icon
                as={option.icon}
                size={22}
                className={on ? 'text-primary' : 'text-muted-foreground'}
              />
              <Text className="mt-1 font-semibold">{option.label}</Text>
              <Text variant="caption" tone="muted">
                {option.hint}
              </Text>
            </PressableScale>
          )
        })}
      </View>
    </View>
  )
}

/** Who the order is for. */
export function CheckoutForm({
  form,
  askDrinks,
}: {
  form: UseFormReturn<CheckoutValues>
  askDrinks: boolean
}) {
  const { control } = form
  return (
    <View className="gap-6 pt-7">
      {askDrinks && (
        <Controller
          control={control}
          name="drinks_timing"
          render={({ field }) => <DrinksChoice value={field.value} onChange={field.onChange} />}
        />
      )}
      <Controller
        control={control}
        name="guest_name"
        render={({ field, fieldState }) => (
          <Input
            ref={field.ref}
            label="Your name"
            icon={UserRound}
            placeholder="Sam"
            autoComplete="given-name"
            maxLength={80}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="guest_phone"
        render={({ field, fieldState }) => (
          <Input
            ref={field.ref}
            label="Phone (optional)"
            icon={Phone}
            placeholder="+250 788 000 000"
            autoComplete="tel"
            keyboardType="phone-pad"
            maxLength={40}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="notes"
        render={({ field }) => (
          <Input
            ref={field.ref}
            label="Note for the whole order (optional)"
            placeholder="It is a birthday"
            maxLength={300}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
          />
        )}
      />
      <Text variant="label" tone="muted" className="font-sans">
        If you have an allergy, please tell a member of staff before you order.
      </Text>
    </View>
  )
}
