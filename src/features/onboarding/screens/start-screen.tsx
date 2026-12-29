import { useRouter } from 'expo-router'
import { View } from 'react-native'

import { Logo } from '@/components/brand/logo'
import { Screen } from '@/components/layout'
import { Enter } from '@/components/motion/enter'
import { Text } from '@/components/ui'
import { useApp } from '@/store/app.store'
import { useIsSignedIn, useSession } from '@/store/session.store'

import { Dome, Tray } from '../components/art/cloche'
import { Plate } from '../components/art/plate'
import { ChoicePanel } from '../components/choice-panel'

/** Two doors: the dining room for guests, the floor for the team. */
export function StartScreen() {
  const router = useRouter()
  const setMode = useApp((s) => s.setMode)
  const signedIn = useIsSignedIn()
  const firstName = useSession((s) => s.user?.first_name)

  return (
    <Screen className="grow gap-4 pb-6 pt-4">
      <Enter className="gap-5 pb-2">
        <Logo />
        <Text variant="hero">Welcome.{'\n'}Who&apos;s joining us?</Text>
      </Enter>

      <Enter index={2} className="flex-1">
        <ChoicePanel
          title="I'm a guest"
          body="Scan your table, see the menu and order."
          onPress={() => {
            setMode('guest')
            router.push('/scan')
          }}
          art={
            <View className="absolute -bottom-10 -right-16">
              <Plate size={236} />
            </View>
          }
        />
      </Enter>

      <Enter index={4} className="flex-1">
        <ChoicePanel
          dark
          title="I work here"
          body={
            signedIn && firstName
              ? `Welcome back, ${firstName}. Go to your tables.`
              : 'Sign in to see your tables, orders and calls.'
          }
          onPress={() => {
            setMode('staff')
            if (signedIn) router.replace('/')
            else router.push('/sign-in')
          }}
          art={
            <View className="absolute -right-12 bottom-3 items-center">
              <View className="z-10 -mb-9">
                <Dome size={176} />
              </View>
              <Tray size={224} empty />
            </View>
          }
        />
      </Enter>
    </Screen>
  )
}
