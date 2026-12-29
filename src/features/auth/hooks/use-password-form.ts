import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import { changePasswordSchema, type ChangePasswordValues } from '../schemas/auth.schema'
import { usePasswordChange } from './use-password-change'

/** The change password form, for the sheet in the profile and the forced screen. */
export function usePasswordForm({ forced, onDone }: { forced: boolean; onDone: () => void }) {
  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { current_password: '', new_password: '', confirm_password: '' },
  })
  const { run, problem } = usePasswordChange({
    forced,
    onDone,
    onWrongPassword: () =>
      form.setError(
        'current_password',
        { message: 'That is not your current password' },
        { shouldFocus: true },
      ),
  })
  return { form, problem, submit: () => void form.handleSubmit(run)() }
}
