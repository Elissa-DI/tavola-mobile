import { Redirect } from 'expo-router'
import { ShieldCheck } from 'lucide-react-native'

import { Button } from '@/components/ui'
import { useSession } from '@/store/session.store'

import { AuthLayout } from '../components/auth-layout'
import { FormNotice } from '../components/form-notice'
import { PasswordFields } from '../components/password-fields'
import { usePasswordForm } from '../hooks/use-password-form'
import { useSignOut } from '../hooks/use-sign-out'

/** Forced on the first sign-in with a temporary password. Later it is a sheet in the profile. */
export function ChangePasswordScreen() {
  const forced = useSession((s) => s.mustChangePassword)
  const signOut = useSignOut()
  // Saving ends the "forced", and with that this screen.
  const { form, problem, submit } = usePasswordForm({ forced: true, onDone: () => undefined })
  const saving = form.formState.isSubmitting
  if (!forced) return <Redirect href="/" />

  return (
    <AuthLayout
      title="Make it yours"
      body="You signed in with a temporary password. Choose your own to go on."
      footer={<Button label="Sign out" variant="ghost" size="sm" onPress={() => void signOut()} />}
    >
      {problem && <FormNotice problem={problem} />}
      <PasswordFields form={form} currentLabel="Temporary password" onSubmit={submit} />
      <Button
        label={saving ? 'Saving' : 'Save password'}
        icon={ShieldCheck}
        loading={saving}
        onPress={submit}
      />
    </AuthLayout>
  )
}
