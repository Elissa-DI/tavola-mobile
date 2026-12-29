import { View } from 'react-native'
import Svg, { Circle } from 'react-native-svg'

import type { TrackedOrder, TrackedStatus } from '../interfaces'
import { PALETTE } from '../lib/palette'
import { progressOf, TRACK_META } from '../lib/tracking'
import { ProgressRing } from './progress-ring'
import { StatusGlyph } from './status-glyph'

const SIZE = 264
const CENTER = SIZE / 2
const WIDTH = 9
const GAP = 8

/** The colour of a part on the plate, repeated next to its name below. */
export const partColor = (index: number) =>
  [PALETTE.gold, PALETTE.mint, PALETTE.champagne][index % 3]

/** The order as a plate: every part of it is a line around the rim. */
export function OrderPlate({ order, status }: { order: TrackedOrder; status: TrackedStatus }) {
  const parts = order.parts.slice(0, 3)
  const inner = CENTER - WIDTH / 2 - parts.length * (WIDTH + GAP) - 4
  const spoken = order.parts.map((p) => `${p.name}: ${TRACK_META[p.status].label}`).join(', ')
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={spoken}
      className="items-center justify-center"
      style={{ width: SIZE, height: SIZE }}
    >
      <View className="absolute inset-0">
        <Svg width={SIZE} height={SIZE}>
          <Circle cx={CENTER} cy={CENTER} r={inner} fill={PALETTE.champagne} fillOpacity={0.06} />
          <Circle
            cx={CENTER}
            cy={CENTER}
            r={inner}
            stroke={PALETTE.champagne}
            strokeOpacity={0.35}
            fill="none"
          />
          <Circle
            cx={CENTER}
            cy={CENTER}
            r={inner - 22}
            stroke={PALETTE.champagne}
            strokeOpacity={0.18}
            fill="none"
          />
          {parts.map((part, i) => (
            <ProgressRing
              key={part.name}
              center={CENTER}
              radius={CENTER - WIDTH / 2 - i * (WIDTH + GAP)}
              width={WIDTH}
              color={partColor(i)}
              progress={progressOf(part.status)}
            />
          ))}
        </Svg>
      </View>
      <StatusGlyph key={status} status={status} />
    </View>
  )
}
