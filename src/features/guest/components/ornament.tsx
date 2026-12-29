import { View } from 'react-native'

import { cn } from '@/lib/cn'

/** The small rule printers put under a heading. */
export function Ornament({ className, line }: { className?: string; line?: string }) {
  const rule = cn('h-px w-10 bg-champagne-foreground/25 dark:bg-champagne/40', line)
  return (
    <View aria-hidden className={cn('flex-row items-center gap-2', className)}>
      <View className={rule} />
      <View className={cn(rule, 'h-1.5 w-1.5 rotate-45')} />
      <View className={rule} />
    </View>
  )
}
