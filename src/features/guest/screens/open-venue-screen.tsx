import { StatusBar } from 'expo-status-bar'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { BookOpen, RefreshCw, ScanLine, Store, WifiOff } from 'lucide-react-native'
import { useCallback, useEffect, useRef, useState } from 'react'
import { View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { Enter } from '@/components/motion/enter'
import { Button, Icon, Text } from '@/components/ui'
import { useApp } from '@/store/app.store'

import { InkButton } from '../components/ink-button'
import { PlateBadge } from '../components/plate-badge'
import { StatusGlyph } from '../components/status-glyph'
import { seatProblemOf, useSeatGuest } from '../hooks/use-seat-guest'
import { checkedLink } from '../lib/links'
import { SEAT_PROBLEMS, type SeatProblem } from '../lib/seat-problems'
import { useGuestTable } from '../store/guest-table.store'

/** Where links and QR codes from outside the app arrive. Seats the guest, then goes on. */
export function OpenVenueScreen() {
  const params = useLocalSearchParams<{ slug: string; code?: string }>()
  const { slug, code } = params
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const seat = useSeatGuest()
  const [problem, setProblem] = useState<SeatProblem | null>(null)
  const started = useRef('')

  const open = useCallback(
    async (withTable: boolean) => {
      setProblem(null)
      const link = checkedLink(slug?.toLowerCase(), withTable ? code : undefined)
      if (!link) return setProblem(checkedLink(slug?.toLowerCase()) ? 'table' : 'venue')
      try {
        if (await seat(link)) return router.replace('/menu')
        // They kept their cart, so they go back to where it belongs.
        if (useGuestTable.getState().venue) useApp.getState().setMode('guest')
        router.replace('/')
      } catch (error) {
        setProblem(seatProblemOf(error))
      }
    },
    [code, router, seat, slug],
  )

  useEffect(() => {
    const target = `${slug}/${code ?? ''}`
    if (started.current === target) return
    started.current = target
    void open(true)
  }, [code, open, slug])

  const canRetry = problem === 'offline' || problem === 'busy'
  return (
    <View
      className="flex-1 items-center justify-center bg-ink px-6"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom + 20 }}
    >
      <StatusBar style="light" />
      <View className="flex-1 items-center justify-center">
        <PlateBadge>
          {problem ? (
            <Icon
              as={canRetry ? WifiOff : problem === 'table' ? ScanLine : Store}
              size={64}
              strokeWidth={1.2}
              className="text-champagne"
            />
          ) : (
            <StatusGlyph status="received" />
          )}
        </PlateBadge>
        <Enter key={problem ?? 'opening'} className="mt-8 items-center gap-3">
          <Text
            variant="hero"
            accessibilityLiveRegion="polite"
            className="text-center text-[32px] leading-10 text-white"
          >
            {problem ? SEAT_PROBLEMS[problem].title : 'Setting your table'}
          </Text>
          <Text className="max-w-sm text-center text-white/75">
            {problem ? SEAT_PROBLEMS[problem].text : 'Just a moment, the menu is on its way.'}
          </Text>
        </Enter>
      </View>
      {problem && (
        <View className="w-full max-w-sm gap-3">
          {canRetry ? (
            <Button
              label="Try again"
              icon={RefreshCw}
              variant="champagne"
              onPress={() => void open(true)}
            />
          ) : (
            <Button
              label="Scan the code again"
              icon={ScanLine}
              variant="champagne"
              onPress={() => router.replace('/scan')}
            />
          )}
          {problem === 'table' ? (
            <InkButton
              label="Only read the menu"
              icon={BookOpen}
              onPress={() => void open(false)}
            />
          ) : (
            <InkButton label="Go to the start" onPress={() => router.replace('/')} />
          )}
        </View>
      )}
    </View>
  )
}
