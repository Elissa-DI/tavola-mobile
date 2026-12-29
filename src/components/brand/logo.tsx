import { View } from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { Text } from '@/components/ui/text'
import { cn } from '@/lib/cn'

/** The fork and knife of the Tavola mark, on a 24 by 24 grid. */
export const MARK_PATH =
  'M7 3v7a3 3 0 0 0 3 3v8M7 3v4M10 3v4M13 3c0 2 1.5 3 2.5 3.5C17 7 18 8 18 11v10'

export function Logo({
  size = 44,
  word = true,
  inverted = false,
  className,
}: {
  size?: number
  word?: boolean
  /** For dark or emerald backgrounds. */
  inverted?: boolean
  className?: string
}) {
  return (
    <View
      accessible
      accessibilityLabel="Tavola"
      className={cn('flex-row items-center gap-3', className)}
    >
      <View
        className={cn(
          'items-center justify-center rounded-2xl',
          inverted ? 'bg-champagne' : 'bg-ink',
        )}
        style={{ width: size, height: size }}
      >
        <Svg width={size * 0.62} height={size * 0.62} viewBox="0 0 24 24" fill="none">
          <Path
            d={MARK_PATH}
            stroke={inverted ? '#064E3B' : '#F8E7C9'}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </View>
      {word && (
        <Text className={cn('font-display-bold text-2xl', inverted && 'text-white')}>Tavola</Text>
      )}
    </View>
  )
}
