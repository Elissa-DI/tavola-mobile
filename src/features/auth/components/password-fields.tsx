import { KeyRound, LockKeyhole } from 'lucide-react-native'
import { useWatch, type UseFormReturn } from 'react-hook-form'

import type { ChangePasswordValues } from '../schemas/auth.schema'
import { FormInput } from './form-input'
import { PasswordChecklist } from './password-checklist'

const HIDDEN = { icon: LockKeyhole, password: true, autoCapitalize: 'none' } as const

/** The old password once, the new one twice. */
export function PasswordFields({
  form: { control, setFocus },
  currentLabel,
  onSubmit,
}: {
  form: UseFormReturn<ChangePasswordValues>
  currentLabel: string
  onSubmit: () => void
}) {
  const next = useWatch({ control, name: 'new_password' })
  return (
    <>
      <FormInput
        {...HIDDEN}
        control={control}
        name="current_password"
        label={currentLabel}
        icon={KeyRound}
        autoComplete="current-password"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => setFocus('new_password')}
      />
      <FormInput
        {...HIDDEN}
        control={control}
        name="new_password"
        label="New password"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => setFocus('confirm_password')}
      />
      <PasswordChecklist value={next} />
      <FormInput
        {...HIDDEN}
        control={control}
        name="confirm_password"
        label="New password again"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="done"
        onSubmitEditing={onSubmit}
      />
    </>
  )
}
