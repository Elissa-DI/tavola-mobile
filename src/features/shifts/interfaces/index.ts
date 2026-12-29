/**
 * Mirrored from the Go backend (internal/domain/shift.go).
 * `date` is a calendar day of the venue (YYYY-MM-DD), the day a shift starts.
 */

export type ShiftColor = 'emerald' | 'sky' | 'amber' | 'rose' | 'violet' | 'slate'

export interface ShiftOccurrence {
  assignment_id: string
  template_id: string
  shift_name: string
  color: ShiftColor
  user_id: string
  /** Set when somebody else normally works this shift. */
  original_user_id?: string
  date: string
  start_at: string
  end_at: string
  break_minutes: number
  takes_orders: boolean
  one_off: boolean
}

/** GET /me/shifts. The answer also lists worked shifts, which phones do not show. */
export interface PersonShifts {
  enabled: boolean
  timezone: string
  now: string
  today: string
  on_now: ShiftOccurrence | null
  next: ShiftOccurrence | null
  upcoming: ShiftOccurrence[] | null
}
