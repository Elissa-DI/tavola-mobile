import { router, type Href } from 'expo-router'

/** Opens a screen with nothing behind it, so "back" cannot return to sign-in. */
export function resetTo(href: Href) {
  if (router.canDismiss()) router.dismissAll()
  router.replace(href)
}
