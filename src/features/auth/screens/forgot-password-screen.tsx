import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'expo-router'
import { MailCheck, Send } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { View } from 'react-native'

import { Enter } from '@/components/motion/enter'
import { Button, Icon, Text } from '@/components/ui'

import { AccountFields } from '../components/account-fields'
import { AuthLayout } from '../components/auth-layout'
import { FormNotice } from '../components/form-notice'
import { useForgotPassword } from '../hooks/use-auth'
import { readLastSignIn } from '../lib/last-sign-in'
import { resetTo } from '../lib/reset-to'
import { signInProblem, type Problem } from '../lib/sign-in-problem'
import { forgotPasswordSchema, type ForgotPasswordValues } from '../schemas/auth.schema'

export function ForgotPasswordScreen() {
  const router = useRouter()
  const forgot = useForgotPassword()
  const [sent, setSent] = useState(false)
  const [problem, setProblem] = useState<Problem | null>(null)
  const { control, handleSubmit, reset, setFocus } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { venue_slug: '', email: '' },
  })
  useEffect(() => {
    void readLastSignIn().then((last) => last && reset(last, { keepDirtyValues: true }))
  }, [reset])

  const submit = handleSubmit(async (values) => {
    setProblem(null)
    try {
      await forgot.mutateAsync(values)
      setSent(true)
    } catch (error) {
      setProblem({ ...signInProblem(error), title: 'The email was not sent' })
    }
  })
  const back = () => (router.canGoBack() ? router.back() : resetTo('/sign-in'))

  return (
    <AuthLayout
      title={sent ? 'Check your email' : 'Forgot password?'}
      body={
        sent
          ? 'The link opens the website, where you choose a new password.'
          : 'We email you a link to choose a new password.'
      }
      onBack={back}
      footer={
        <Button label="Back to start" variant="ghost" size="sm" onPress={() => resetTo('/start')} />
      }
    >
      {sent ? (
        <Enter className="gap-6">
          <View className="h-20 w-20 items-center justify-center self-center rounded-full bg-champagne">
            <Icon as={MailCheck} size={34} className="text-champagne-foreground" />
          </View>
          {/* The API never tells whether an account exists, so neither do we. */}
          <Text tone="muted" className="text-center">
            If there is an account for that venue and email, the link is on its way. It can take a
            minute. Look in your spam folder too.
          </Text>
          <Button label="Back to sign in" onPress={back} />
        </Enter>
      ) : (
        <>
          {problem && <FormNotice problem={problem} />}
          <AccountFields
            control={control}
            focusEmail={() => setFocus('email')}
            onNext={() => void submit()}
            last
          />
          <Button
            label={forgot.isPending ? 'Sending' : 'Send the link'}
            icon={Send}
            loading={forgot.isPending}
            onPress={() => void submit()}
          />
        </>
      )}
    </AuthLayout>
  )
}
