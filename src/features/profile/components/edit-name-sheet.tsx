import { zodResolver } from '@hookform/resolvers/zod'
import { Check } from 'lucide-react-native'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { View } from 'react-native'

import { toast } from '@/components/common'
import { Button, Input, Sheet } from '@/components/ui'
import type { AuthUser } from '@/features/auth/interfaces'
import { getApiErrorMessage } from '@/lib/api-error'

import { useUpdateProfile } from '../hooks/use-profile'
import { profileSchema, type ProfileValues } from '../schemas/profile.schema'

const FIELDS = [
  { name: 'first_name', label: 'First name', autoComplete: 'given-name' },
  { name: 'last_name', label: 'Last name', autoComplete: 'family-name' },
] as const

export function EditNameSheet({
  open,
  onClose,
  user,
}: {
  open: boolean
  onClose: () => void
  user: AuthUser | null
}) {
  const update = useUpdateProfile()
  const { control, handleSubmit, reset, setError, setFocus, formState } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { first_name: '', last_name: '' },
  })
  useEffect(() => {
    if (open) reset({ first_name: user?.first_name ?? '', last_name: user?.last_name ?? '' })
  }, [open, reset, user])

  const save = handleSubmit(async (values) => {
    try {
      await update.mutateAsync(values)
      onClose()
      toast.success('Name saved')
    } catch (error) {
      // A toast would be hidden behind the sheet.
      setError('last_name', { message: getApiErrorMessage(error, 'Could not save your name') })
    }
  })

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Your name"
      description="Your team sees it on orders and shifts."
      footer={
        <Button
          label={update.isPending ? 'Saving' : 'Save'}
          icon={Check}
          loading={update.isPending}
          disabled={!formState.isDirty}
          onPress={() => void save()}
        />
      }
    >
      <View className="gap-4">
        {FIELDS.map((item, i) => (
          <Controller
            key={item.name}
            control={control}
            name={item.name}
            render={({ field, fieldState }) => (
              <Input
                ref={field.ref}
                label={item.label}
                autoComplete={item.autoComplete}
                autoCapitalize="words"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
                returnKeyType={i === 0 ? 'next' : 'done'}
                onSubmitEditing={() => (i === 0 ? setFocus('last_name') : void save())}
              />
            )}
          />
        ))}
      </View>
    </Sheet>
  )
}
