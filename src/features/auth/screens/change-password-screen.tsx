import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'expo-router'
import { KeyRound, LockKeyhole, ShieldCheck } from 'lucide-react-native'
import { useForm, useWatch } from 'react-hook-form'

import { Button } from '@/components/ui'
import { useSession } from '@/store/session.store'

import { AuthLayout } from '../components/auth-layout'
import { FormInput } from '../components/form-input'
import { FormNotice } from '../components/form-notice'
import { PasswordChecklist } from '../components/password-checklist'
import { usePasswordChange } from '../hooks/use-password-change'
import { useSignOut } from '../hooks/use-sign-out'
import { resetTo } from '../lib/reset-to'
import { changePasswordSchema, type ChangePasswordValues } from '../schemas/auth.schema'

/** From the profile, and forced on the first sign-in with a temporary password. */
export function ChangePasswordScreen() {
  const router = useRouter()
  const forced = useSession((s) => s.mustChangePassword)
  const signOut = useSignOut()
  const leave = () => (router.canGoBack() ? router.back() : resetTo('/'))

  const { control, handleSubmit, setError, setFocus, formState } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { current_password: '', new_password: '', confirm_password: '' },
  })
  const next = useWatch({ control, name: 'new_password' })
  const { run, problem } = usePasswordChange({
    forced,
    onWrongPassword: () =>
      setError(
        'current_password',
        { message: 'That is not your current password' },
        { shouldFocus: true },
      ),
    onDone: () => (forced ? resetTo('/') : leave()),
  })
  const submit = () => void handleSubmit(run)()

  return (
    <AuthLayout
      title={forced ? 'Make it yours' : 'New password'}
      body={
        forced
          ? 'You signed in with a temporary password. Choose your own to go on.'
          : 'Your other devices will be signed out.'
      }
      onBack={forced ? undefined : leave}
      footer={
        forced && (
          <Button label="Sign out" variant="ghost" size="sm" onPress={() => void signOut()} />
        )
      }
    >
      {problem && <FormNotice problem={problem} />}
      <FormInput
        control={control}
        name="current_password"
        label={forced ? 'Temporary password' : 'Current password'}
        icon={KeyRound}
        password
        autoCapitalize="none"
        autoComplete="current-password"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => setFocus('new_password')}
      />
      <FormInput
        control={control}
        name="new_password"
        label="New password"
        icon={LockKeyhole}
        password
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => setFocus('confirm_password')}
      />
      <PasswordChecklist value={next} />
      <FormInput
        control={control}
        name="confirm_password"
        label="New password again"
        icon={LockKeyhole}
        password
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="done"
        onSubmitEditing={submit}
      />
      <Button
        label={formState.isSubmitting ? 'Saving' : 'Save password'}
        icon={ShieldCheck}
        loading={formState.isSubmitting}
        onPress={submit}
      />
    </AuthLayout>
  )
}
