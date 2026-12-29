import { PencilLine } from 'lucide-react-native'
import { View } from 'react-native'

import { Avatar, Badge, IconButton, Text } from '@/components/ui'
import type { AuthUser, Venue } from '@/features/auth/interfaces'
import { initials } from '@/lib/format'

/** The name badge of the person, as worn on the floor. */
export function ProfileHero({
  user,
  venue,
  roles,
  onEdit,
}: {
  user: AuthUser | null
  venue: Venue | null
  roles: string[]
  onEdit: () => void
}) {
  const name = [user?.first_name, user?.last_name].filter(Boolean).join(' ') || 'Your profile'
  return (
    <View className="overflow-hidden rounded-4xl bg-ink">
      <View pointerEvents="none" className="absolute -right-20 -top-24 h-64 w-64">
        <View className="absolute inset-0 rounded-full border border-champagne/30" />
        <View className="absolute inset-4 rounded-full border border-champagne/15" />
        <View className="absolute inset-14 rounded-full bg-champagne/10" />
      </View>

      <View className="gap-5 p-6">
        <View className="flex-row items-start justify-between">
          <Avatar initials={initials(user?.first_name, user?.last_name)} className="h-16 w-16" />
          <IconButton
            icon={PencilLine}
            label="Edit your name"
            onPress={onEdit}
            className="border-white/20 bg-white/10"
            iconClassName="text-white"
          />
        </View>
        <View className="gap-1">
          <Text numberOfLines={2} className="font-display-bold text-[30px] leading-9 text-white">
            {name}
          </Text>
          <Text variant="label" numberOfLines={1} className="font-sans text-white/70">
            {user?.email}
          </Text>
        </View>
        <View className="flex-row flex-wrap gap-2">
          {roles.map((role) => (
            <Badge key={role} label={role} tone="champagne" />
          ))}
        </View>
      </View>

      <View className="flex-row items-center justify-between border-t border-dashed border-champagne/30 px-6 py-4">
        <Text numberOfLines={1} className="flex-1 font-display text-lg text-champagne">
          {venue?.name}
        </Text>
      </View>
    </View>
  )
}
