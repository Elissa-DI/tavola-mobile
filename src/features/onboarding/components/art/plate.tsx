import Svg, { Circle, Defs, Ellipse, G, Path, RadialGradient, Stop } from 'react-native-svg'

import { ART } from '../../constants/art'

/** A plate of pasta seen from above. */
export function Plate({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <RadialGradient id="plate" cx="50%" cy="42%" r="60%">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="1" stopColor={ART.champagne} />
        </RadialGradient>
      </Defs>
      <Ellipse cx={100} cy={106} rx={96} ry={94} fill="#000000" opacity={0.16} />
      <Circle cx={100} cy={100} r={96} fill="url(#plate)" />
      <Circle cx={100} cy={100} r={88} fill="none" stroke={ART.champagneDeep} strokeWidth={1.5} />
      <Circle cx={100} cy={100} r={62} fill={ART.cream} stroke={ART.champagne} strokeWidth={3} />
      <Circle cx={100} cy={100} r={44} fill={ART.pastaDeep} />
      <G fill="none" stroke={ART.pasta} strokeWidth={6} strokeLinecap="round">
        <Path d="M60 104c-2-26 20-44 42-42 24 2 40 22 36 44-4 20-22 32-42 28" />
        <Path d="M72 122c-10-18-2-42 20-48 20-4 38 10 38 30 0 16-14 28-30 26" />
        <Path d="M82 116c-8-12-2-30 14-32 14-2 24 8 24 20s-10 18-20 16-10-14-2-18" />
        <Path d="M68 128c14 16 42 18 58 2" />
      </G>
      <G fill={ART.tomato}>
        <Circle cx={78} cy={86} r={9} />
        <Circle cx={126} cy={116} r={10} />
        <Circle cx={96} cy={132} r={7} />
      </G>
      <G fill={ART.leaf}>
        <Path d="M104 98c-2-16 8-26 24-28 0 16-8 28-24 28z" />
        <Path d="M102 100c-14 4-24-2-30-14 14-4 26 2 30 14z" />
      </G>
      <G stroke={ART.cream} strokeWidth={1.2} strokeLinecap="round" opacity={0.6}>
        <Path d="M106 96l16-20" />
        <Path d="M99 98L80 89" />
      </G>
    </Svg>
  )
}
