import Svg, { Circle, G, Line } from 'react-native-svg'

import { PALETTE } from '../lib/palette'

const TICKS = Array.from({ length: 72 }, (_, i) => i * 5)

/** A plate seen from above, drawn in fine lines. The mark of the guest portal. */
export function PlateArt({ size, color = PALETTE.gold }: { size: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200" fill="none" aria-hidden>
      <Circle cx={100} cy={100} r={98} stroke={color} strokeWidth={0.8} />
      <Circle cx={100} cy={100} r={93} stroke={color} strokeWidth={0.4} />
      <G stroke={color} strokeWidth={0.6}>
        {TICKS.map((angle) => (
          <Line
            key={angle}
            x1={100}
            y1={12}
            x2={100}
            y2={angle % 15 === 0 ? 22 : 16}
            transform={`rotate(${angle} 100 100)`}
          />
        ))}
      </G>
      <Circle cx={100} cy={100} r={66} stroke={color} strokeWidth={0.8} />
      <Circle cx={100} cy={100} r={62} stroke={color} strokeWidth={0.4} />
    </Svg>
  )
}
