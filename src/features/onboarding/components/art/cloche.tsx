import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg'

import { ART } from '../../constants/art'

/** The dome a waiter lifts at the table. 200 by 104 at size 200. */
export function Dome({ size }: { size: number }) {
  return (
    <Svg width={size} height={size * 0.52} viewBox="0 0 200 104">
      <Defs>
        <LinearGradient id="dome" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={ART.cream} />
          <Stop offset="0.5" stopColor={ART.champagne} />
          <Stop offset="1" stopColor={ART.champagneDeep} />
        </LinearGradient>
      </Defs>
      <Circle cx={100} cy={10} r={8} fill={ART.champagneDeep} />
      <Path d="M14 98C14 50 52 18 100 18s86 32 86 80z" fill="url(#dome)" />
      <Path
        d="M36 82c4-26 22-42 46-48"
        stroke="#FFFFFF"
        strokeWidth={6}
        strokeLinecap="round"
        fill="none"
        opacity={0.8}
      />
      <Rect x={8} y={95} width={184} height={8} rx={4} fill={ART.champagneDeep} />
    </Svg>
  )
}

/** The tray under the dome, with what was cooked. */
export function Tray({ size, empty = false }: { size: number; empty?: boolean }) {
  return (
    <Svg width={size} height={size * 0.36} viewBox="0 0 240 86">
      {!empty && (
        <>
          <Path d="M76 60c0-26 18-38 44-38s46 12 46 38z" fill={ART.pastaDeep} />
          <Path
            d="M84 56c4-18 18-26 36-26s34 8 38 26M98 58c2-10 10-16 22-16s22 6 24 16"
            stroke={ART.pasta}
            strokeWidth={6}
            strokeLinecap="round"
            fill="none"
          />
          <Circle cx={98} cy={38} r={8} fill={ART.tomato} />
          <Circle cx={146} cy={44} r={9} fill={ART.tomato} />
          <Path d="M118 24c-2-14 6-22 20-24 1 14-6 24-20 24z" fill={ART.leaf} />
          <Path d="M116 25c-10 1-18-5-21-15 11-1 19 5 21 15z" fill={ART.leaf} />
        </>
      )}
      <Ellipse cx={120} cy={64} rx={116} ry={16} fill={ART.champagneDeep} />
      <Ellipse cx={120} cy={60} rx={116} ry={15} fill={ART.champagne} />
      <Ellipse cx={120} cy={59} rx={92} ry={9} fill={ART.cream} />
      {!empty && <Path d="M72 58c0-3 96-3 96 0 0 6-96 6-96 0z" fill={ART.pastaDeep} />}
    </Svg>
  )
}
