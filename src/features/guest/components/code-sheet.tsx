import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, Hash, Store } from 'lucide-react-native'
import { Controller, useForm } from 'react-hook-form'
import { View } from 'react-native'

import { Button, Input, Sheet } from '@/components/ui'

import type { TableLink } from '../lib/links'
import { toSlug } from '../lib/links'
import { tableCodeSchema, type TableCodeValues } from '../schemas/table-code.schema'

/** For when the camera cannot help: the two codes from the card on the table. */
export function CodeSheet({
  open,
  busy,
  error,
  venue,
  onClose,
  onSubmit,
}: {
  open: boolean
  busy: boolean
  error?: string
  /** Filled in when the guest was somewhere already. */
  venue?: string
  onClose: () => void
  onSubmit: (link: TableLink) => void
}) {
  const { control, handleSubmit } = useForm<TableCodeValues>({
    resolver: zodResolver(tableCodeSchema),
    defaultValues: { venue: venue ?? '', code: '' },
  })
  const submit = handleSubmit((v) =>
    onSubmit({ slug: toSlug(v.venue), code: v.code.trim() || undefined }),
  )

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Type the code"
      description="Both are printed on the card on your table."
      footer={
        <Button
          label="Continue"
          trailingIcon={ArrowRight}
          loading={busy}
          onPress={() => void submit()}
        />
      }
    >
      <View className="gap-5 pb-1">
        <Controller
          control={control}
          name="venue"
          render={({ field, fieldState }) => (
            <Input
              ref={field.ref}
              label="Venue code"
              icon={Store}
              placeholder="the-copper-tap"
              autoCapitalize="none"
              autoCorrect={false}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="code"
          render={({ field, fieldState }) => (
            <Input
              ref={field.ref}
              label="Table code (optional)"
              icon={Hash}
              placeholder="aB3dE5gH"
              hint="Capital and small letters matter. Leave it empty to only read the menu."
              autoCapitalize="none"
              autoCorrect={false}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              onSubmitEditing={() => void submit()}
              error={fieldState.error?.message ?? error}
            />
          )}
        />
      </View>
    </Sheet>
  )
}
