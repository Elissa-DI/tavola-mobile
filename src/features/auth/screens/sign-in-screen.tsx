import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'expo-router'
import { KeyRound, LogIn } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { View } from 'react-native'

import { toast } from '@/components/common'
import { Button } from '@/components/ui'
import { haptics } from '@/lib/haptics'
import { useSession } from '@/store/session.store'

import { AccountFields } from '../components/account-fields'
import { AuthLayout } from '../components/auth-layout'
import { FormInput } from '../components/form-input'
import { FormNotice } from '../components/form-notice'
import { useFinalizeAuth, useLogin } from '../hooks/use-auth'
import { readLastSignIn, rememberSignIn } from '../lib/last-sign-in'
import { resetTo } from '../lib/reset-to'
import { signInProblem, type Problem } from '../lib/sign-in-problem'
import { loginSchema, type LoginValues } from '../schemas/auth.schema'
import { useMfaChallenge } from '../store/mfa-challenge.store'

const EXPIRED: Problem = {
  tone: 'warning',
  title: 'Please sign in again',
  message: 'For your safety, your last session has ended.',
}

export function SignInScreen() {
  const router = useRouter()
  const expired = useSession((s) => s.expired)
  const [problem, setProblem] = useState<Problem | null>(null)
  const login = useLogin()
  const finalize = useFinalizeAuth()

  const { control, handleSubmit, reset, resetField, setFocus, formState } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { venue_slug: '', email: '', password: '' },
  })

  useEffect(() => {
    void readLastSignIn().then((last) => {
      if (last) reset({ ...last, password: '' }, { keepDirtyValues: true })
    })
  }, [reset])

  const submit = handleSubmit(async (values) => {
    setProblem(null)
    try {
      const result = await login.mutateAsync(values)
      await rememberSignIn(values)
      if (result.mfa_required && result.mfa_token) {
        useMfaChallenge.getState().begin(result.mfa_token)
        resetField('password')
        router.push('/verify-code')
        return
      }
      await finalize(result)
      haptics.success()
      if (result.user?.first_name) toast.success(`Welcome back, ${result.user.first_name}`)
    } catch (error) {
      haptics.error()
      setProblem(signInProblem(error))
    }
  })

  const notice = problem ?? (expired ? EXPIRED : null)

  return (
    <AuthLayout
      title="Good to see you"
      body="Sign in to your venue to start your shift."
      onBack={() => resetTo('/start')}
    >
      {notice && <FormNotice problem={notice} />}
      <AccountFields
        control={control}
        focusEmail={() => setFocus('email')}
        onNext={() => setFocus('password')}
      />
      <View className="gap-1">
        <FormInput
          control={control}
          name="password"
          label="Password"
          icon={KeyRound}
          password
          placeholder="Your password"
          autoCapitalize="none"
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={() => void submit()}
        />
        <Button
          label="Forgot password?"
          variant="ghost"
          size="sm"
          className="-mr-3 self-end px-3"
          onPress={() => router.push('/forgot-password')}
        />
      </View>
      <Button
        label={formState.isSubmitting ? 'Signing in' : 'Sign in'}
        icon={LogIn}
        loading={formState.isSubmitting}
        onPress={() => void submit()}
      />
    </AuthLayout>
  )
}
