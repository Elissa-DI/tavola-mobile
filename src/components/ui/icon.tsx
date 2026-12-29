import type { LucideIcon } from 'lucide-react-native'
import { cssInterop } from 'nativewind'
import { Platform, Text as RNText } from 'react-native'

import { cn } from '@/lib/cn'

export interface IconProps {
  /** Any icon of lucide-react-native. */
  as: LucideIcon
  size?: number
  strokeWidth?: number
  /** Colour comes from a text class, e.g. "text-primary". */
  className?: string
}

function Glyph({
  as: Component,
  size = 20,
  strokeWidth = 2,
  color,
}: IconProps & { color?: string }) {
  return <Component size={size} color={color} strokeWidth={strokeWidth} />
}

const NativeGlyph = cssInterop(Glyph, {
  className: { target: false, nativeStyleToProp: { color: true } },
})

export function Icon({ className, ...props }: IconProps) {
  const classes = cn('text-foreground', className)
  // Browsers pass the colour down by inheritance, phones need it as a prop.
  if (Platform.OS === 'web') {
    return (
      <RNText aria-hidden className={cn('leading-[0]', classes)}>
        <Glyph {...props} color="currentColor" />
      </RNText>
    )
  }
  return <NativeGlyph {...props} className={classes} />
}
