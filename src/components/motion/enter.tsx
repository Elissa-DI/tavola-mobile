import type { ReactNode } from 'react'
import { FadeInDown, ReduceMotion } from 'react-native-reanimated'

import { AnimatedView } from './animated'

/** Slides content in. Pass the position in a list to stagger the first few. */
export function Enter({
  index = 0,
  children,
  className,
}: {
  index?: number
  children: ReactNode
  className?: string
}) {
  return (
    <AnimatedView
      className={className}
      entering={FadeInDown.delay(Math.min(index, 8) * 45)
        .duration(320)
        .reduceMotion(ReduceMotion.System)}
    >
      {children}
    </AnimatedView>
  )
}
