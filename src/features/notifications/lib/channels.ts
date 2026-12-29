import { AndroidImportance, setNotificationChannelAsync } from 'expo-notifications'
import { Platform } from 'react-native'

export type Channel =
  'deliver' | 'call' | 'kitchen' | 'bar' | 'cancelled' | 'attention' | 'update' | 'order'
export type Audience = 'staff' | 'guest'

interface ChannelSpec {
  /** Shown in the phone's settings and in the sound list. */
  name: string
  hint: string
  audience: Audience
  importance: 'max' | 'high' | 'default'
  vibration: number[]
}

const staff = (
  name: string,
  hint: string,
  importance: ChannelSpec['importance'],
  vibration: number[],
): ChannelSpec => ({ name, hint, audience: 'staff', importance, vibration })

/**
 * The server names one of these in every push. Android fixes sound and vibration
 * when it first creates a channel: a later change needs a new id here and in
 * tavola-backend internal/domain/push.go.
 */
export const CHANNELS: Record<Channel, ChannelSpec> = {
  deliver: staff('Ready to deliver', 'Three rising notes', 'max', [0, 120, 80, 120, 80, 260]),
  call: staff('Table is calling', 'A doorbell', 'max', [0, 350, 200, 350]),
  kitchen: staff('Kitchen order', 'A counter bell', 'max', [0, 150, 100, 150, 100, 150]),
  bar: staff('Bar order', 'Clinking glasses', 'max', [0, 90, 60, 90]),
  attention: staff('Needs attention', 'A fast alarm', 'max', [0, 200, 80, 200, 80, 200]),
  cancelled: staff('Cancelled', 'Three falling notes', 'high', [0, 500]),
  update: staff('Everything else', 'One soft note', 'default', [0, 80]),
  order: {
    name: 'Your order',
    hint: 'A soft chime',
    audience: 'guest',
    importance: 'high',
    vibration: [0, 200, 120, 200],
  },
}

/** Made by scripts/make-sounds.mjs and put into the app by app.config.ts. */
export const soundFile = (channel: Channel) => `${channel}.wav`

/** The same table as in tavola-backend internal/domain/push.go. null is silent. */
const BY_KIND: Record<string, Channel | null> = {
  ticket_assigned: 'deliver',
  waiter_call: 'call',
  ticket_new: 'kitchen',
  ticket_new_bar: 'bar',
  ticket_cancelled: 'cancelled',
  ticket_unstaffed: 'attention',
  ticket_waiting: 'attention',
  waiter_call_waiting: 'attention',
  payment_due: 'attention',
  ticket_preparing: null,
  guest_order: 'order',
}

export function channelFor(kind?: string): Channel | null {
  return kind && kind in BY_KIND ? BY_KIND[kind] : 'update'
}

/** Android shows nothing for a channel that does not exist, so this comes first. */
export async function ensureChannels(audience: Audience): Promise<void> {
  if (Platform.OS !== 'android') return
  const { MAX, HIGH, DEFAULT } = AndroidImportance
  const importance = { max: MAX, high: HIGH, default: DEFAULT }
  for (const [id, spec] of Object.entries(CHANNELS) as [Channel, ChannelSpec][]) {
    if (spec.audience !== audience) continue
    await setNotificationChannelAsync(id, {
      name: spec.name,
      importance: importance[spec.importance],
      sound: soundFile(id),
      vibrationPattern: spec.vibration,
      enableVibrate: true,
    })
  }
}
