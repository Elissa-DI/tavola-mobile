import * as Haptics from 'expo-haptics'
import { Platform } from 'react-native'

const run = (effect: () => Promise<void>) => () => {
  if (Platform.OS !== 'web') void effect().catch(() => undefined)
}

/** Small physical feedback. tap: any press; success and error: a result. */
export const haptics = {
  tap: run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  select: run(() => Haptics.selectionAsync()),
  success: run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  error: run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
}
