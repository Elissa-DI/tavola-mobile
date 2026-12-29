import { ShieldCheck } from 'lucide-react-native'
import { View } from 'react-native'

import { Button, Sheet } from '@/components/ui'

import { usePasswordForm } from '../hooks/use-password-form'
import { FormNotice } from './form-notice'
import { PasswordFields } from './password-fields'

/** From the profile. Mount it to open it, so it never keeps an old entry. */
export function ChangePasswordSheet({ onClose }: { onClose: () => void }) {
  const { form, problem, submit } = usePasswordForm({ forced: false, onDone: onClose })
  const saving = form.formState.isSubmitting
  return (
    <Sheet
      open
      onClose={onClose}
      title="Change password"
      description="Your other devices will be signed out."
      footer={
        <Button
          label={saving ? 'Saving' : 'Save password'}
          icon={ShieldCheck}
          loading={saving}
          onPress={submit}
        />
      }
    >
      <View className="gap-4">
        {problem && <FormNotice problem={problem} />}
        <PasswordFields form={form} currentLabel="Current password" onSubmit={submit} />
      </View>
    </Sheet>
  )
}
