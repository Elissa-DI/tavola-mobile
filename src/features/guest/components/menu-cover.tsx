import { useRouter } from 'expo-router'
import { MapPin, ScanLine } from 'lucide-react-native'
import { View } from 'react-native'

import { SearchInput } from '@/components/common'
import { PressableScale } from '@/components/motion/pressable-scale'
import { Enter } from '@/components/motion/enter'
import { Icon, IconButton, Text } from '@/components/ui'

import type { GuestVenue } from '../store/guest-table.store'
import { Ornament } from './ornament'
import { PlateArt } from './plate-art'

function greeting(hour = new Date().getHours()) {
  if (hour < 5) return 'Good evening'
  if (hour < 12) return 'Good morning'
  return hour < 18 ? 'Good afternoon' : 'Good evening'
}

/** The cover of the menu: whose it is, and which table is reading it. */
export function MenuCover({
  venue,
  query,
  onQuery,
  filterButton,
}: {
  venue: GuestVenue
  query: string
  onQuery: (query: string) => void
  filterButton?: React.ReactNode
}) {
  const router = useRouter()
  return (
    <View>
      <View className="overflow-hidden bg-ink pb-14">
        <View className="absolute -right-28 -top-10 opacity-40">
          <PlateArt size={340} />
        </View>
        <View className="w-full max-w-2xl self-center px-5 pt-4">
          <View className="flex-row items-center justify-between">
            <PressableScale
              onPress={() => router.push('/scan')}
              accessibilityLabel={
                venue.table ? `You are at ${venue.table.label}. Change table` : 'Scan your table'
              }
              className="h-11 flex-row items-center gap-2 rounded-full bg-champagne px-4"
            >
              <Icon
                as={venue.table ? MapPin : ScanLine}
                size={16}
                className="text-champagne-foreground"
              />
              <Text className="font-semibold text-sm text-champagne-foreground">
                {venue.table?.label ?? 'Scan your table'}
              </Text>
            </PressableScale>
            {venue.table && (
              <IconButton
                icon={ScanLine}
                label="Scan another table"
                onPress={() => router.push('/scan')}
                className="border-white/25 bg-white/10"
                iconClassName="text-white"
              />
            )}
          </View>
          <Enter>
            <Text className="mt-9 text-champagne">{greeting()}, welcome to</Text>
            <Text
              variant="hero"
              numberOfLines={3}
              className="mt-1 max-w-[85%] text-[44px] leading-[50px] text-white"
            >
              {venue.name}
            </Text>
            <Ornament className="mt-5" line="bg-champagne/60 dark:bg-champagne/60" />
          </Enter>
        </View>
      </View>
      <View className="-mt-7 w-full max-w-2xl flex-row items-center gap-3 self-center px-5">
        <SearchInput
          value={query}
          onChange={onQuery}
          placeholder="Search the menu"
          className="h-14 flex-1 shadow-sm"
        />
        {filterButton}
      </View>
    </View>
  )
}
