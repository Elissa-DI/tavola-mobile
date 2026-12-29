import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form'

import { Input, type InputProps } from '@/components/ui'

/** An Input that belongs to a form: value, error and focus are wired. */
export function FormInput<T extends FieldValues>({
  control,
  name,
  ...props
}: { control: Control<T>; name: Path<T> } & Omit<InputProps, 'value' | 'onChangeText' | 'error'>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Input
          ref={field.ref}
          value={field.value}
          onChangeText={field.onChange}
          onBlur={field.onBlur}
          error={fieldState.error?.message}
          {...props}
        />
      )}
    />
  )
}
