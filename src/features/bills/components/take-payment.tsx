import { randomUUID } from 'expo-crypto'
import {
  Banknote,
  CreditCard,
  Ellipsis,
  Landmark,
  Smartphone,
  Wallet,
  type LucideIcon,
} from 'lucide-react-native'
import { useState } from 'react'
import { View } from 'react-native'

import { toast } from '@/components/common'
import { Button, Chip, Input, Sheet, Text } from '@/components/ui'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatCents } from '@/lib/format'

import { usePayBill } from '../hooks/use-bill'
import type { Bill, PaymentMethod } from '../interfaces'
import { toAmount, toCents } from '../lib/money'

const METHODS: { value: PaymentMethod; label: string; icon: LucideIcon }[] = [
  { value: 'cash', label: 'Cash', icon: Banknote },
  { value: 'mobile_money', label: 'Mobile money', icon: Smartphone },
  { value: 'card', label: 'Card', icon: CreditCard },
  { value: 'bank_transfer', label: 'Bank transfer', icon: Landmark },
  { value: 'other', label: 'Other', icon: Ellipsis },
]

/** Second step: what the guest paid, and how. Part of the bill is fine too. */
export function TakePayment({ bill, onClose }: { bill: Bill; onClose: () => void }) {
  const pay = usePayBill()
  const balance = Math.max(0, bill.total_cents - bill.amount_paid_cents)
  const [method, setMethod] = useState<PaymentMethod>('cash')
  const [amount, setAmount] = useState(() => toAmount(balance))
  const [reference, setReference] = useState('')
  // One key while this is open: pressing twice records one payment.
  const [key] = useState(randomUUID)

  const cents = toCents(amount)
  const problem =
    cents === null || (cents === 0 && balance > 0)
      ? 'Enter an amount'
      : cents > balance
        ? `Only ${formatCents(balance, bill.currency)} is left to pay`
        : undefined

  const submit = () =>
    pay.mutate(
      {
        id: bill.id,
        provider: 'manual',
        method,
        amount_cents: cents ?? 0,
        idempotency_key: key,
        reference: reference.trim() || undefined,
      },
      {
        onSuccess: (paid) => {
          onClose()
          const left = paid.total_cents - paid.amount_paid_cents
          toast.success(
            'Payment recorded',
            left > 0 ? `${formatCents(left, paid.currency)} is left to pay.` : undefined,
          )
        },
      },
    )

  return (
    <Sheet
      open
      onClose={onClose}
      title="Take payment"
      description={`${formatCents(balance, bill.currency)} to pay on bill ${bill.number}.`}
      footer={
        <>
          {pay.isError && (
            <Text variant="label" tone="destructive" accessibilityLiveRegion="polite">
              {getApiErrorMessage(pay.error, 'Could not record the payment')}
            </Text>
          )}
          <Button
            label="Record payment"
            icon={Wallet}
            disabled={!!problem}
            loading={pay.isPending}
            onPress={submit}
          />
        </>
      }
    >
      <View className="gap-4">
        <View className="flex-row flex-wrap gap-2">
          {METHODS.map((m) => (
            <Chip
              key={m.value}
              label={m.label}
              icon={m.icon}
              selected={m.value === method}
              onPress={() => setMethod(m.value)}
            />
          ))}
        </View>
        <Input
          label="Amount"
          keyboardType="decimal-pad"
          value={amount}
          onChangeText={setAmount}
          error={problem}
          hint="Change it if the guest pays only a part now."
        />
        <Input
          label="Reference (optional)"
          value={reference}
          onChangeText={setReference}
          maxLength={200}
          placeholder="e.g. MP240611.1432"
        />
      </View>
    </Sheet>
  )
}
