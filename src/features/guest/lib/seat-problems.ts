/** Why a guest could not be taken to a table, and what they can do about it. */
export const SEAT_PROBLEMS = {
  venue: {
    title: 'This place is not open here',
    text: 'The venue is closed on Tavola or the code is wrong. Please ask a member of staff.',
  },
  table: {
    title: 'We do not know this table',
    text: 'Its code may have been replaced. Scan the code on your table again, or ask a member of staff.',
  },
  offline: {
    title: 'We could not reach the restaurant',
    text: 'Check your connection and try again.',
  },
  busy: {
    title: 'Too many tries',
    text: 'Please wait a minute and try again.',
  },
} as const

export type SeatProblem = keyof typeof SEAT_PROBLEMS
