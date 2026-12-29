import { BellRing, Check, Footprints } from 'lucide-react-native'
import { View } from 'react-native'
import { FadeInDown, FadeOut, LinearTransition, ReduceMotion } from 'react-native-reanimated'

import { AnimatedView } from '@/components/motion/animated'
import { Button, Icon, Text } from '@/components/ui'
import { cn } from '@/lib/cn'
import { tableTitle } from '@/lib/format'

import type { WaiterCall } from '../interfaces'
import { Elapsed } from './elapsed'

/** Guests notice three minutes without an answer. */
const LATE_AFTER = 3

export function CallCard({
  call,
  onAcknowledge,
  onResolve,
  busy,
  /** Who it belongs to, on the list of all calls. */
  owner,
}: {
  call: WaiterCall
  onAcknowledge?: () => void
  onResolve?: () => void
  busy?: boolean
  owner?: string
}) {
  const coming = call.status === 'acknowledged'
  return (
    <AnimatedView
      entering={FadeInDown.duration(280).reduceMotion(ReduceMotion.System)}
      exiting={FadeOut.duration(160)}
      layout={LinearTransition.duration(220).reduceMotion(ReduceMotion.System)}
      className={cn(
        'mb-3 gap-4 rounded-4xl border-2 bg-card p-5',
        coming ? 'border-border' : 'border-warning',
      )}
    >
      <View className="flex-row items-start gap-4">
        <View
          className={cn(
            'h-14 w-14 items-center justify-center rounded-full',
            coming ? 'bg-info/10' : 'bg-warning/10',
          )}
        >
          <Icon
            as={coming ? Footprints : BellRing}
            size={26}
            className={coming ? 'text-info' : 'text-warning'}
          />
        </View>
        <View className="flex-1 gap-1">
          <Text variant="title" numberOfLines={2}>
            {tableTitle(call.table_label)}
          </Text>
          <Text>{call.note || 'Asking for a waiter'}</Text>
          <View className="mt-2 flex-row flex-wrap items-center gap-x-3 gap-y-1">
            <Elapsed since={call.created_at} limit={LATE_AFTER} />
            {(owner || coming) && (
              <Text variant="label" tone="muted" className="font-sans">
                {[coming && 'On the way', owner].filter(Boolean).join(' · ')}
              </Text>
            )}
          </View>
        </View>
      </View>
      {(onAcknowledge || onResolve) && (
        <View className="flex-row gap-3">
          {onAcknowledge && !coming && (
            <Button
              label="On my way"
              icon={Footprints}
              disabled={busy}
              onPress={onAcknowledge}
              className="flex-1 px-3"
            />
          )}
          {onResolve && (
            <Button
              label="Done"
              icon={Check}
              variant={coming ? 'primary' : 'outline'}
              disabled={busy}
              onPress={onResolve}
              className={cn('px-5', coming && 'flex-1')}
            />
          )}
        </View>
      )}
    </AnimatedView>
  )
}
