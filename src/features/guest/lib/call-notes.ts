import type { LucideIcon } from 'lucide-react-native'
import { CircleHelp, GlassWater, ReceiptText, Utensils } from 'lucide-react-native'

/** The longest note the server takes. */
export const NOTE_MAX = 280

export const OTHER = 'Something else'

export const CALL_NOTES: { text: string; icon: LucideIcon }[] = [
  { text: 'The bill please', icon: ReceiptText },
  { text: 'Water', icon: GlassWater },
  { text: 'Cutlery', icon: Utensils },
  { text: OTHER, icon: CircleHelp },
]

/** What the waiter reads: the quick choice first, then what the guest typed. */
export const callNote = (choice: string | null, typed: string) =>
  [choice === OTHER ? null : choice, typed.trim()].filter(Boolean).join('. ').slice(0, NOTE_MAX)
