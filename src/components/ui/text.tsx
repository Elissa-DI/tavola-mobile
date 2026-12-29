import { cva, type VariantProps } from 'class-variance-authority'
import { Text as RNText, type TextProps } from 'react-native'

import { cn } from '@/lib/cn'

const styles = cva('text-foreground', {
  variants: {
    variant: {
      hero: 'font-display-bold text-4xl leading-[44px]',
      title: 'font-display text-2xl leading-8',
      heading: 'font-semibold text-lg leading-6',
      body: 'font-sans text-base leading-6',
      label: 'font-medium text-sm leading-5',
      caption: 'font-sans text-xs leading-4',
    },
    tone: {
      default: '',
      muted: 'text-muted-foreground',
      primary: 'text-primary',
      onPrimary: 'text-primary-foreground',
      destructive: 'text-destructive',
      success: 'text-success',
    },
  },
  defaultVariants: { variant: 'body', tone: 'default' },
})

export type AppTextProps = TextProps & VariantProps<typeof styles> & { className?: string }

/** All text in the app. Weights are fonts, so use font-medium, font-semibold, font-bold. */
export function Text({ variant, tone, className, ...props }: AppTextProps) {
  return (
    <RNText
      accessibilityRole={variant === 'hero' || variant === 'title' ? 'header' : undefined}
      maxFontSizeMultiplier={1.6}
      className={cn(styles({ variant, tone }), className)}
      {...props}
    />
  )
}
