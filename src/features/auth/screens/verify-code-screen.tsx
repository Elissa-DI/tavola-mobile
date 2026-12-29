import { Redirect, useRouter } from 'expo-router'
import { KeyRound, ShieldCheck } from 'lucide-react-native'
import { useState } from 'react'

import { Button, Input } from '@/components/ui'
import { haptics } from '@/lib/haptics'
import { useIsSignedIn } from '@/store/session.store'

import { AuthLayout } from '../components/auth-layout'
import { CodeInput } from '../components/code-input'
import { FormNotice } from '../components/form-notice'
import { useFinalizeAuth, useMfaVerify } from '../hooks/use-auth'
import { resetTo } from '../lib/reset-to'
import { codeProblem, type Problem } from '../lib/sign-in-problem'
import { useMfaChallenge } from '../store/mfa-challenge.store'

/** The second step of a sign-in, for people with two-factor turned on. */
export function VerifyCodeScreen() {
  const router = useRouter()
  const token = useMfaChallenge((s) => s.token)
  const signedIn = useIsSignedIn()
  const verify = useMfaVerify()
  const finalize = useFinalizeAuth()
  const [recovery, setRecovery] = useState(false)
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<Problem | null>(null)

  // Opened by a link, or the app was restarted between the steps.
  if (!token) return signedIn ? null : <Redirect href="/sign-in" />

  const submit = async (value = code) => {
    if (busy || value.trim().length < 6) return
    setBusy(true)
    setProblem(null)
    try {
      await finalize(await verify.mutateAsync({ mfa_token: token, code: value.trim() }))
      haptics.success()
    } catch (error) {
      haptics.error()
      setProblem(codeProblem(error))
      setCode('')
    } finally {
      setBusy(false)
    }
  }
  const leave = (href: '/sign-in' | '/start') => {
    if (href === '/sign-in' && router.canGoBack()) router.back()
    else resetTo(href)
    useMfaChallenge.getState().end()
  }

  return (
    <AuthLayout
      title="One more step"
      body={
        recovery
          ? 'Enter one of the recovery codes you saved. Each works once.'
          : 'Enter the 6-digit code from your authenticator app.'
      }
      onBack={() => leave('/sign-in')}
      footer={
        <Button label="Back to start" variant="ghost" size="sm" onPress={() => leave('/start')} />
      }
    >
      {problem && <FormNotice problem={problem} />}
      {recovery ? (
        <Input
          label="Recovery code"
          icon={KeyRound}
          value={code}
          onChangeText={setCode}
          autoCapitalize="none"
          autoCorrect={false}
          autoFocus
          returnKeyType="go"
          onSubmitEditing={() => void submit()}
        />
      ) : (
        <CodeInput
          value={code}
          onChange={setCode}
          onFull={(full) => void submit(full)}
          invalid={problem?.tone === 'error' && code === ''}
          disabled={busy}
        />
      )}
      <Button
        label={busy ? 'Checking' : 'Continue'}
        icon={ShieldCheck}
        loading={busy}
        disabled={code.trim().length < 6}
        onPress={() => void submit()}
      />
      <Button
        label={recovery ? 'Use the authenticator app' : 'Use a recovery code'}
        variant="ghost"
        size="md"
        disabled={busy}
        onPress={() => {
          setRecovery((now) => !now)
          setCode('')
          setProblem(null)
        }}
      />
    </AuthLayout>
  )
}
