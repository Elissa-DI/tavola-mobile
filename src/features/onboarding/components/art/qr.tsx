import Svg, { Path, Rect } from 'react-native-svg'

import { ART } from '../../constants/art'

/** Only looks like a code: scanning it opens nothing. */
const CELLS = [
  '........#.#..........',
  '..........##.........',
  '........##..#........',
  '........#.##.........',
  '.........#.#.........',
  '........##...........',
  '........#.#.#........',
  '.........##..........',
  '#.##..#.#..##.#.##..#',
  '.#..##.#.##...##..#..',
  '##.#..##...#.#..##.#.',
  '..#.##..#.##..#.#..##',
  '#..#..#.##..#..##.#..',
  '........#.#..##...#.#',
  '.........##.#..#.##..',
  '........#..#.##...#.#',
  '........##.#...##.#..',
  '.........#..##.#..##.',
  '........#.##..#.##..#',
  '..........#.#..#.#.#.',
  '........##..##..#..#.',
]
const DOTS = CELLS.map((row, y) =>
  [...row].map((cell, x) => (cell === '#' ? `M${x} ${y}h1v1h-1z` : '')).join(''),
).join('')
const CORNERS = [
  [0, 0],
  [14, 0],
  [0, 14],
] as const

export function Qr({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 21 21">
      <Path d={DOTS} fill={ART.emerald} />
      {CORNERS.map(([x, y]) => [
        <Rect
          key={`${x}${y}`}
          x={x + 0.5}
          y={y + 0.5}
          width={6}
          height={6}
          rx={1.4}
          stroke={ART.emerald}
          strokeWidth={1}
          fill="none"
        />,
        <Rect
          key={`${x}${y}in`}
          x={x + 2}
          y={y + 2}
          width={3}
          height={3}
          rx={0.7}
          fill={ART.emerald}
        />,
      ])}
    </Svg>
  )
}
