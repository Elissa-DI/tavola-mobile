import { z } from 'zod'

/** The same rule as the server: 7 to 15 digits, written any usual way. */
const phone = z
  .string()
  .trim()
  .max(40)
  .refine(
    (v) => {
      const digits = v.replace(/\D/g, '').length
      return v === '' || (/^\+?[\d\s().-]+$/.test(v) && digits >= 7 && digits <= 15)
    },
    { message: 'Enter a valid phone number, like +250 788 000 000' },
  )

export const checkoutSchema = z.object({
  guest_name: z.string().trim().min(1, 'Tell us your name, so we know who to bring it to').max(80),
  guest_phone: phone,
  notes: z.string().trim().max(300),
  drinks_timing: z.enum(['immediate', 'with_order']),
})

export type CheckoutValues = z.infer<typeof checkoutSchema>
