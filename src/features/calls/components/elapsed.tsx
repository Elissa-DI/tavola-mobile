import { Clock, Flame } from 'lucide-react-native'
import { View } from 'react-native'

import { Icon, Text } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatMinutes, minutesSince } from '@/lib/format'

import { useNow } from '../hooks/use-now'

/** How long somebody has been waiting. Turns red, with a flame, after `limit` minutes. */
export function Elapsed({
  since,
  limit,
  onInk = false,
  className,
}: {
  since: string
  limit: number
  /** For the dark cards. */
  onInk?: boolean
  className?: string
}) {
  const minutes = minutesSince(since, useNow())
  const late = minutes >= limit
  return (
    <View
      accessibilityLabel={`Waiting ${formatMinutes(minutes)}${late ? ', late' : ''}`}
      className={cn(
        'flex-row items-center gap-1.5 self-start rounded-full px-3 py-1.5',
        onInk ? 'bg-white/10' : 'bg-muted',
        className,
        late && 'bg-destructive',
      )}
    >
      <Icon
        as={late ? Flame : Clock}
        size={14}
        className={
          late ? 'text-destructive-foreground' : onInk ? 'text-white' : 'text-muted-foreground'
        }
      />
      <Text
        className={cn(
          'font-semibold text-sm leading-5',
          late ? 'text-destructive-foreground' : onInk ? 'text-white' : 'text-foreground',
        )}
      >
        {formatMinutes(minutes)}
      </Text>
    </View>
  )
}
