import { Send, ShoppingBag, Wallet, Wine } from 'lucide-react-native'
import { ScrollView, View } from 'react-native'

import { EmptyState } from '@/components/common'
import { Button, Chip, Icon, Input, Text } from '@/components/ui'
import { useVenueSettings } from '@/features/venue-settings'
import { formatCents } from '@/lib/format'

import type { DraftLine } from '../../interfaces'
import { isMixed, totalCents } from '../../lib/dish'
import { DRINKS_OPTIONS, PAY_OPTIONS } from '../../lib/status'
import { useDraft } from '../../store/draft.store'
import { ReviewLine } from './review-line'

/** The last look before the kitchen gets it. */
export function ReviewStep({
  currency,
  busyId,
  sending,
  onEdit,
  onSend,
  onBack,
}: {
  currency: string
  busyId?: string
  sending: boolean
  onEdit: (line: DraftLine) => void
  onSend: () => void
  onBack: () => void
}) {
  const draft = useDraft()
  const { lines } = draft
  const rule = useVenueSettings().data?.pay_timing
  const blocked = lines.some((l) => l.problem)

  if (lines.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Nothing picked yet"
        message="Tap a dish on the menu to add it."
        action={{ label: 'Back to the menu', onPress: onBack }}
      />
    )
  }

  return (
    <View className="flex-1">
      {/* A handful of lines: a plain list keeps the text fields below steady. */}
      <ScrollView
        className="-mx-5 flex-1"
        contentContainerClassName="px-5 pb-6 pt-1"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {lines.map((line) => (
          <ReviewLine
            key={line.uid}
            line={line}
            currency={currency}
            busy={busyId === line.menu_item_id}
            onEdit={() => onEdit(line)}
            onQuantity={(quantity) => draft.setQuantity(line.uid, quantity)}
          />
        ))}

        <View className="mt-4 gap-6">
          {isMixed(lines) && (
            <View className="gap-3">
              <View className="flex-row items-center gap-2">
                <Icon as={Wine} size={18} />
                <Text variant="heading">When should drinks come?</Text>
              </View>
              <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup">
                {DRINKS_OPTIONS.map((option) => (
                  <Chip
                    key={option.value}
                    label={option.label}
                    icon={option.icon}
                    selected={draft.drinks === option.value}
                    onPress={() => draft.set({ drinks: option.value })}
                  />
                ))}
              </View>
            </View>
          )}
          {rule === 'any' && (
            <View className="gap-3">
              <View className="flex-row items-center gap-2">
                <Icon as={Wallet} size={18} />
                <Text variant="heading">When does the guest want to pay?</Text>
              </View>
              <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup">
                {PAY_OPTIONS.map((option) => (
                  <Chip
                    key={option.label}
                    label={option.label}
                    icon={option.icon}
                    selected={draft.payFirst === option.first}
                    onPress={() => draft.set({ payFirst: option.first })}
                  />
                ))}
              </View>
            </View>
          )}
          {rule === 'first' && (
            <View className="flex-row items-center gap-3 rounded-3xl bg-champagne p-4">
              <Icon as={Wallet} size={18} className="text-champagne-foreground" />
              <Text className="flex-1 font-medium text-champagne-foreground">
                The guest pays first. It is prepared once it is paid.
              </Text>
            </View>
          )}
          {draft.type === 'takeaway' && (
            <Input
              label="Guest name (optional)"
              value={draft.guestName}
              onChangeText={(guestName) => draft.set({ guestName })}
              maxLength={160}
              autoCapitalize="words"
              placeholder="Who picks it up?"
            />
          )}
          <Input
            label="Note for the whole order (optional)"
            value={draft.notes}
            onChangeText={(notes) => draft.set({ notes })}
            maxLength={1000}
            placeholder="Birthday table, bring it together"
          />
        </View>
      </ScrollView>

      <View className="-mx-5 gap-3 border-t border-border bg-background px-5 pb-8 pt-4">
        <View className="flex-row items-baseline justify-between">
          <Text tone="muted">Total</Text>
          <Text className="font-display-bold text-3xl leading-10">
            {formatCents(totalCents(lines), currency)}
          </Text>
        </View>
        <Button
          label={blocked ? 'Fix the marked dishes first' : 'Send the order'}
          icon={blocked ? undefined : Send}
          disabled={blocked}
          loading={sending}
          onPress={onSend}
        />
      </View>
    </View>
  )
}
