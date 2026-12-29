import { z } from 'zod'

import { isSlug, isTableCode, toSlug } from '../lib/links'

/** What a guest types when the camera cannot help. */
export const tableCodeSchema = z.object({
  venue: z
    .string()
    .trim()
    .min(1, 'Enter the venue code from the card on your table')
    .refine((v) => v === '' || isSlug(toSlug(v)), 'Use letters, numbers and dashes only'),
  code: z
    .string()
    .trim()
    .refine((v) => v === '' || isTableCode(v), 'That does not look like a table code'),
})

export type TableCodeValues = z.infer<typeof tableCodeSchema>
