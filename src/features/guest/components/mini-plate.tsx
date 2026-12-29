import { View } from 'react-native'
import Svg from 'react-native-svg'

import { Icon } from '@/components/ui'

import type { TrackedOrder } from '../interfaces'
import { headline, progressOf, TRACK_META } from '../lib/tracking'
import { partColor } from './order-plate'
import { ProgressRing } from './progress-ring'

const SIZE = 72

/** The plate of the tracking screen, small enough for a list. */
export function MiniPlate({ order }: { order: TrackedOrder }) {
  const { status } = headline(order)
  return (
    <View
      aria-hidden
      className="items-center justify-center rounded-full bg-ink"
      style={{ width: SIZE, height: SIZE }}
    >
      <View className="absolute inset-0">
        <Svg width={SIZE} height={SIZE}>
          {order.parts.slice(0, 2).map((part, i) => (
            <ProgressRing
              key={part.name}
              center={SIZE / 2}
              radius={SIZE / 2 - 5 - i * 6}
              width={3.5}
              color={partColor(i)}
              progress={progressOf(part.status)}
            />
          ))}
        </Svg>
      </View>
      <Icon as={TRACK_META[status].icon} size={22} strokeWidth={1.8} className="text-champagne" />
    </View>
  )
}
