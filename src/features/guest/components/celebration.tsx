import { useEffect, useState } from 'react'
import { View } from 'react-native'
import {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated'

import { AnimatedView } from '@/components/motion/animated'

import { PALETTE } from '../lib/palette'

const PIECES = Array.from({ length: 34 }, (_, i) => {
  const angle = (i / 34) * Math.PI * 2 + (i % 3) * 0.2
  const reach = 110 + ((i * 47) % 100)
  return {
    x: Math.cos(angle) * reach,
    y: Math.sin(angle) * reach - 40,
    fall: 130 + ((i * 31) % 90),
    turn: 200 + ((i * 83) % 400),
    color: PALETTE.confetti[i % PALETTE.confetti.length],
    round: i % 3 === 0,
  }
})

function Piece({ piece, time }: { piece: (typeof PIECES)[number]; time: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const out = 1 - Math.pow(1 - time.value, 4)
    return {
      opacity: time.value === 0 ? 0 : 1 - Math.pow(time.value, 5),
      transform: [
        { translateX: piece.x * out },
        { translateY: piece.y * out + piece.fall * time.value * time.value },
        { rotate: `${piece.turn * time.value}deg` },
      ],
    }
  })
  return (
    <AnimatedView
      style={[style, { backgroundColor: piece.color }]}
      className={piece.round ? 'absolute h-2 w-2 rounded-full' : 'absolute h-3 w-1.5 rounded-sm'}
    />
  )
}

/** One burst from the middle of the plate when an order was just sent. */
export function Celebration() {
  const still = useReducedMotion()
  const time = useSharedValue(0)
  const [done, setDone] = useState(false)

  useEffect(() => {
    time.set(withTiming(1, { duration: 2200, easing: Easing.out(Easing.quad) }))
    const timer = setTimeout(() => setDone(true), 2400)
    return () => clearTimeout(timer)
  }, [time])

  if (still || done) return null
  return (
    <View
      pointerEvents="none"
      aria-hidden
      className="absolute inset-0 z-10 items-center justify-center"
    >
      {PIECES.map((piece, i) => (
        <Piece key={i} piece={piece} time={time} />
      ))}
    </View>
  )
}
