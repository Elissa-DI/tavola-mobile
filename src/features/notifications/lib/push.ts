import { isRunningInExpoGo } from 'expo'
import * as Device from 'expo-device'
import * as Notifications from 'expo-notifications'
import { Platform } from 'react-native'

import { env } from '@/config/env'
import { decodeJwt } from '@/lib/jwt'
import { useSession } from '@/store/session.store'

import { devicesService } from '../api/devices.service'
import { pushStoreReady, usePush, type Permission } from '../store/push.store'
import { ensureChannels, type Audience } from './channels'

/** Push needs a real phone, a build of our own and an Expo project. */
export const pushReady =
  Platform.OS !== 'web' && Device.isDevice && !isRunningInExpoGo() && Boolean(env.easProjectId)

/** The staff token the server knows, so signing out can take it back. */
let staffToken: string | null = null
let registering: Promise<boolean> | null = null

const sessionId = () => decodeJwt(useSession.getState().accessToken)?.sid

function remember(answer: Notifications.NotificationPermissionsStatus): Permission {
  const permission = answer.granted ? 'granted' : answer.canAskAgain ? 'undetermined' : 'denied'
  usePush.setState({ permission })
  return permission
}

export const readPermission = async () => remember(await Notifications.getPermissionsAsync())

/** Shows the phone's own question. */
async function requestPermission(audience: Audience): Promise<boolean> {
  await ensureChannels(audience) // Android asks only when a channel exists
  return remember(await Notifications.requestPermissionsAsync()) === 'granted'
}

/** True when we may send. Explains and asks at most once per audience. */
async function allowed(audience: Audience): Promise<boolean> {
  await pushStoreReady()
  const permission = await readPermission()
  if (permission === 'granted') {
    await ensureChannels(audience)
    return true
  }
  const { asked, prompt } = usePush.getState()
  if (permission === 'denied' || asked[audience] || prompt) return false
  const yes = await new Promise<boolean>((answer) =>
    usePush.setState({ asked: { ...asked, [audience]: true }, prompt: { audience, answer } }),
  )
  return yes && requestPermission(audience)
}

async function expoToken(device?: Notifications.DevicePushToken): Promise<string> {
  const { data } = await Notifications.getExpoPushTokenAsync({
    projectId: env.easProjectId,
    devicePushToken: device,
  })
  return data
}

async function saveStaff(device?: Notifications.DevicePushToken): Promise<boolean> {
  const session = sessionId()
  const token = await expoToken(device)
  // Signed out, or somebody else signed in, while the phone fetched its token.
  if (!session || sessionId() !== session) return false
  await devicesService.addStaff(token)
  staffToken = token
  return true
}

/** Connects this phone to the signed-in person. False means: not now. */
export function registerStaffPush(): Promise<boolean> {
  registering ??= allowed('staff')
    .then((yes) => yes && saveStaff())
    .catch(() => false)
    .finally(() => {
      registering = null
    })
  return registering
}

/** For the button in the inbox: the person asked for it, so no explanation first. */
export async function turnOnStaffPush(): Promise<boolean> {
  return pushReady && (await requestPermission('staff')) && saveStaff()
}

/** The phone replaced its token: whatever used the old one moves along. */
export async function renewPush(device: Notifications.DevicePushToken): Promise<void> {
  if (staffToken) await saveStaff(device)
  const { guestOrder } = usePush.getState()
  if (guestOrder) {
    await devicesService.addGuest(guestOrder.slug, guestOrder.token, await expoToken(device))
  }
}

/** Sends updates about one guest order to this phone. Asks for permission first. */
export async function registerGuestPush(slug: string, orderToken: string): Promise<void> {
  if (!pushReady) return
  // Let the guest see that the order went through before asking anything.
  await new Promise((resolve) => setTimeout(resolve, 1800))
  if (!(await allowed('guest'))) return
  await devicesService.addGuest(slug, orderToken, await expoToken())
  usePush.setState({ guestOrder: { slug, token: orderToken } })
}

/** Stops staff notifications on this phone. Call before signing out, while the session works. */
export async function unregisterStaffPush(): Promise<void> {
  const token = staffToken
  staffToken = null
  if (token) await devicesService.removeStaff(token)
}

/** Leaves nothing about work on the lock screen once somebody signed out. */
export async function forgetStaff(): Promise<void> {
  staffToken = null
  if (Platform.OS === 'web') return
  await Notifications.dismissAllNotificationsAsync()
  await Notifications.setBadgeCountAsync(0)
}
