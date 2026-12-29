import type { ComponentProps, ComponentType } from 'react'
import { Platform, Pressable, View, type PressableProps, type ViewProps } from 'react-native'
import Animated from 'react-native-reanimated'

/**
 * Animated parts that take Tailwind classes. In the browser Reanimated drops
 * class names, so there they travel to the inner part under another name.
 */
type Classes = { classes?: string }

function WebView({ classes, ...props }: ViewProps & Classes) {
  return <View className={classes} {...props} />
}
function WebPressable({ classes, ...props }: PressableProps & Classes) {
  return <Pressable className={classes} {...props} />
}

const AnimatedWebView = Animated.createAnimatedComponent(WebView)
const AnimatedWebPressable = Animated.createAnimatedComponent(WebPressable)
const NativePressable = Animated.createAnimatedComponent(Pressable)

type AnimatedViewProps = ComponentProps<typeof Animated.View> & { className?: string }
type AnimatedPressableProps = ComponentProps<typeof NativePressable> & { className?: string }

export const AnimatedView: ComponentType<AnimatedViewProps> =
  Platform.OS === 'web'
    ? ({ className, ...props }) => <AnimatedWebView classes={className} {...(props as object)} />
    : Animated.View

export const AnimatedPressable: ComponentType<AnimatedPressableProps> =
  Platform.OS === 'web'
    ? ({ className, ...props }) => (
        <AnimatedWebPressable classes={className} {...(props as object)} />
      )
    : NativePressable
