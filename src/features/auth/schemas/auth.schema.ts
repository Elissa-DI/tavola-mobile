import { z } from 'zod'

/** One line of the live checklist under a new password. The rules of the web app. */
export const PASSWORD_RULES: { id: string; label: string; test: (value: string) => boolean }[] = [
  { id: 'length', label: 'At least 12 characters', test: (v) => v.length >= 12 },
  { id: 'lower', label: 'A lowercase letter', test: (v) => /[a-z]/.test(v) },
  { id: 'upper', label: 'An uppercase letter', test: (v) => /[A-Z]/.test(v) },
  { id: 'number', label: 'A number', test: (v) => /[0-9]/.test(v) },
  { id: 'special', label: 'A special character', test: (v) => /[^A-Za-z0-9]/.test(v) },
]

const strongPassword = z.string().superRefine((value, ctx) => {
  const missing = PASSWORD_RULES.find((rule) => !rule.test(value))
  if (missing) {
    ctx.addIssue({ code: 'custom', message: `Password needs: ${missing.label.toLowerCase()}` })
  }
})

const account = {
  venue_slug: z.string().trim().toLowerCase().min(1, 'Enter your venue code'),
  email: z
    .string()
    .trim()
    .min(1, 'Enter your email')
    .pipe(z.email('That does not look like an email address')),
}

export const loginSchema = z.object({
  ...account,
  password: z.string().min(1, 'Enter your password'),
})
export type LoginValues = z.infer<typeof loginSchema>

export const forgotPasswordSchema = z.object(account)
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>

export const changePasswordSchema = z
  .object({
    current_password: z.string().min(1, 'Enter your current password'),
    new_password: strongPassword,
    confirm_password: z.string().min(1, 'Type the new password again'),
  })
  .refine((d) => d.new_password === d.confirm_password, {
    message: 'The two passwords are not the same',
    path: ['confirm_password'],
  })
  .refine((d) => d.new_password !== d.current_password, {
    message: 'Choose a password you do not use now',
    path: ['new_password'],
  })
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>
