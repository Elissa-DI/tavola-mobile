const token = (name) => `hsl(var(--${name}) / <alpha-value>)`
const pair = (name) => ({ DEFAULT: token(name), foreground: token(`${name}-foreground`) })

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        background: token('background'),
        foreground: token('foreground'),
        border: token('border'),
        input: token('input'),
        ring: token('ring'),
        card: pair('card'),
        primary: pair('primary'),
        secondary: pair('secondary'),
        muted: pair('muted'),
        accent: pair('accent'),
        champagne: pair('champagne'),
        destructive: pair('destructive'),
        success: pair('success'),
        warning: pair('warning'),
        info: pair('info'),
        ink: token('ink'), // the deep emerald of the brand, the same in both themes
      },
      // React Native picks a weight by font family, not by font-weight.
      fontFamily: {
        sans: ['Inter_400Regular'],
        medium: ['Inter_500Medium'],
        semibold: ['Inter_600SemiBold'],
        bold: ['Inter_700Bold'],
        display: ['Fraunces_600SemiBold'],
        'display-bold': ['Fraunces_700Bold'],
      },
      borderRadius: { '4xl': '32px' },
    },
  },
  plugins: [],
}
