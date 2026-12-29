import Constants from 'expo-constants'
import { useRouter } from 'expo-router'
import { ArrowRightLeft, Bell, CalendarDays, KeyRound, LogOut } from 'lucide-react-native'
import { useState } from 'react'
import { View } from 'react-native'

import { ListRow } from '@/components/common'
import { AppHeader, Screen } from '@/components/layout'
import { Enter } from '@/components/motion/enter'
import { Card, Text } from '@/components/ui'
import { ChangePasswordSheet, useSignOut } from '@/features/auth'
import { useGuestTable } from '@/features/guest'
import { NotificationBell } from '@/features/notifications'
import { useApp } from '@/store/app.store'
import { useSession } from '@/store/session.store'

import { EditNameSheet } from '../components/edit-name-sheet'
import { ProfileHero } from '../components/profile-hero'
import { ThemePicker } from '../components/theme-picker'
import { useAccountProfile } from '../hooks/use-profile'

const Divider = () => <View className="ml-[72px] h-px bg-border" />

export function ProfileScreen() {
  const router = useRouter()
  const signOut = useSignOut()
  const session = useSession()
  const profile = useAccountProfile()
  const [editing, setEditing] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)

  // The session is on the phone, so the page is complete before the answer.
  const user = profile.data?.user ?? session.user
  const venue = profile.data?.venue ?? session.venue
  const roles = profile.data?.roles ?? session.roles

  const viewAsGuest = () => {
    useApp.getState().setMode('guest')
    router.replace(useGuestTable.getState().venue ? '/menu' : '/start')
  }

  return (
    <Screen
      header={<AppHeader title="Profile" right={<NotificationBell />} />}
      refreshing={profile.isRefetching}
      onRefresh={() => void profile.refetch()}
      className="gap-7"
    >
      <Enter>
        <ProfileHero user={user} venue={venue} roles={roles} onEdit={() => setEditing(true)} />
      </Enter>

      <Enter index={1}>
        <Card className="overflow-hidden p-0">
          <ListRow
            icon={CalendarDays}
            title="My shifts"
            subtitle="When you work next"
            onPress={() => router.push('/shifts')}
          />
          <Divider />
          <ListRow
            icon={Bell}
            title="Notifications"
            subtitle="Alerts and what you missed"
            onPress={() => router.push('/notifications')}
          />
          <Divider />
          <ListRow
            icon={KeyRound}
            title="Change password"
            onPress={() => setChangingPassword(true)}
          />
        </Card>
      </Enter>

      <Enter index={2} className="gap-3">
        <Text variant="heading">Appearance</Text>
        <ThemePicker />
      </Enter>

      <Enter index={3}>
        <Card className="overflow-hidden p-0">
          <ListRow
            icon={ArrowRightLeft}
            title="Switch to guest view"
            subtitle="You stay signed in"
            onPress={viewAsGuest}
          />
          <Divider />
          <ListRow icon={LogOut} title="Sign out" destructive onPress={() => void signOut()} />
        </Card>
      </Enter>

      <Text variant="caption" tone="muted" className="text-center">
        Tavola {Constants.expoConfig?.version}
      </Text>

      <EditNameSheet open={editing} onClose={() => setEditing(false)} user={user} />
      {changingPassword && <ChangePasswordSheet onClose={() => setChangingPassword(false)} />}
    </Screen>
  )
}
