import { CircleAlert, ListRestart, NotebookPen, Pencil, Trash2 } from 'lucide-react-native'
import { View } from 'react-native'
import { FadeOut, LinearTransition, ReduceMotion } from 'react-native-reanimated'

import { AnimatedView } from '@/components/motion/animated'
import { Button, Icon, IconButton, Stepper, Text } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatCents } from '@/lib/format'

import type { DraftLine } from '../../interfaces'
import { choicesOf, lineCents, MAX_QUANTITY } from '../../lib/dish'

export function ReviewLine({
  line,
  currency,
  busy,
  onEdit,
  onQuantity,
}: {
  line: DraftLine
  currency: string
  busy: boolean
  /** Opens the choices of this line. */
  onEdit: () => void
  /** Zero removes it. */
  onQuantity: (quantity: number) => void
}) {
  const choices = choicesOf(line)
  const { problem } = line
  return (
    <AnimatedView
      exiting={FadeOut.duration(140)}
      layout={LinearTransition.duration(200).reduceMotion(ReduceMotion.System)}
      className={cn(
        'mb-3 gap-3 rounded-4xl border bg-card p-4 pl-5',
        problem ? 'border-2 border-destructive' : 'border-border',
      )}
    >
      <View className="flex-row items-start gap-3">
        <View className="flex-1 gap-0.5 pt-0.5">
          <Text className="font-display text-lg leading-6">{line.name}</Text>
          {choices !== '' && (
            <Text variant="label" tone="muted" className="font-sans">
              {choices}
            </Text>
          )}
          {line.notes !== '' && (
            <View className="flex-row items-start gap-1.5 pt-1">
              <Icon as={NotebookPen} size={14} className="mt-0.5 text-warning" />
              <Text variant="label" className="flex-1 text-warning">
                {line.notes}
              </Text>
            </View>
          )}
        </View>
        <Text className="pt-0.5 font-semibold">{formatCents(lineCents(line), currency)}</Text>
      </View>

      {problem ? (
        <View className="gap-3 rounded-3xl bg-destructive/10 p-4">
          <View className="flex-row items-start gap-2">
            <Icon as={CircleAlert} size={18} className="mt-0.5 text-destructive" />
            <Text className="flex-1 font-medium">{problem.message}</Text>
          </View>
          {problem.code === 'choose_again' ? (
            <Button
              label="Choose again"
              icon={ListRestart}
              size="md"
              loading={busy}
              onPress={onEdit}
            />
          ) : (
            <Button
              label="Remove it"
              icon={Trash2}
              size="md"
              variant="outline"
              onPress={() => onQuantity(0)}
            />
          )}
        </View>
      ) : (
        <View className="flex-row items-center justify-between">
          <IconButton
            icon={Pencil}
            label={`Change ${line.name}`}
            disabled={busy}
            onPress={onEdit}
            className={cn('h-12 w-12', busy && 'opacity-50')}
          />
          <Stepper
            min={0}
            max={MAX_QUANTITY}
            value={line.quantity}
            onChange={onQuantity}
            label={line.name}
          />
        </View>
      )}
    </AnimatedView>
  )
}
