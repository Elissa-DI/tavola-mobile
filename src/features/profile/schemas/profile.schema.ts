import { z } from 'zod'

export const profileSchema = z.object({
  first_name: z
    .string()
    .trim()
    .min(1, 'Enter your first name')
    .max(80, 'Use at most 80 characters'),
  last_name: z.string().trim().max(80, 'Use at most 80 characters'),
})
export type ProfileValues = z.infer<typeof profileSchema>
