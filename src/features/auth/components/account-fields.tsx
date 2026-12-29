import { Building2, Mail } from 'lucide-react-native'
import type { Control, Path } from 'react-hook-form'

import type { ForgotPasswordValues } from '../schemas/auth.schema'
import { FormInput } from './form-input'

/** Venue and email, asked by sign-in and by "forgot password". */
export function AccountFields<T extends ForgotPasswordValues>({
  control,
  focusEmail,
  onNext,
  last = false,
}: {
  control: Control<T>
  focusEmail: () => void
  /** The keyboard button of the email field. */
  onNext: () => void
  last?: boolean
}) {
  return (
    <>
      <FormInput
        control={control}
        name={'venue_slug' as Path<T>}
        label="Venue code"
        icon={Building2}
        placeholder="the-copper-tap"
        hint="The short name of your venue. Your manager knows it."
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="off"
        returnKeyType="next"
        onSubmitEditing={focusEmail}
        submitBehavior="submit"
      />
      <FormInput
        control={control}
        name={'email' as Path<T>}
        label="Email"
        icon={Mail}
        placeholder="you@venue.com"
        keyboardType="email-address"
        inputMode="email"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="username"
        returnKeyType={last ? 'send' : 'next'}
        submitBehavior={last ? 'blurAndSubmit' : 'submit'}
        onSubmitEditing={onNext}
      />
    </>
  )
}
