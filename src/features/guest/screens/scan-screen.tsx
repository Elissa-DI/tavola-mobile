import { CameraView } from 'expo-camera'
import { StatusBar } from 'expo-status-bar'
import { useIsFocused, useRouter } from 'expo-router'
import { Flashlight, FlashlightOff, Keyboard, X } from 'lucide-react-native'
import { useRef, useState } from 'react'
import { ActivityIndicator, Platform, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { IconButton, Text } from '@/components/ui'
import { env } from '@/config/env'
import { haptics } from '@/lib/haptics'

import { CodeSheet } from '../components/code-sheet'
import { InkButton } from '../components/ink-button'
import { ScanIntro } from '../components/scan-intro'
import { Viewfinder } from '../components/viewfinder'
import { useCameraState } from '../hooks/use-camera-state'
import { seatProblemOf, useSeatGuest } from '../hooks/use-seat-guest'
import { parseTableLink, type TableLink } from '../lib/links'
import { SEAT_PROBLEMS } from '../lib/seat-problems'
import { useGuestTable } from '../store/guest-table.store'

/** The camera reports a code many times a second; the same one counts once in this time. */
const REPEAT_MS = 4000
/** iOS cannot open the question about the cart while the sheet is still closing. */
const SHEET_CLOSE_MS = 400

const FILL = { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 } as const
const HINT = 'Hold your phone over the code on your table'

export function ScanScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const focused = useIsFocused()
  const seat = useSeatGuest()
  const camera = useCameraState()
  const venue = useGuestTable((s) => s.venue)

  const [torch, setTorch] = useState(false)
  const [typing, setTyping] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string>()
  const working = useRef(false)
  const last = useRef({ text: '', at: 0 })

  const open = async (link: TableLink, typed: boolean) => {
    if (working.current) return
    working.current = true
    setBusy(true)
    setProblem(undefined)
    try {
      const other = venue && venue.slug !== link.slug
      if (typed && other && Platform.OS === 'ios') {
        setTyping(false)
        await new Promise((resolve) => setTimeout(resolve, SHEET_CLOSE_MS))
      }
      if (await seat(link)) {
        haptics.success()
        setTyping(false)
        router.dismissTo('/menu')
      }
    } catch (error) {
      haptics.error()
      const { title, text } = SEAT_PROBLEMS[seatProblemOf(error)]
      setProblem(`${title}. ${text}`)
    } finally {
      working.current = false
      setBusy(false)
    }
  }

  const onScanned = ({ data }: { data: string }) => {
    const now = Date.now()
    if (working.current || typing) return
    if (data === last.current.text && now - last.current.at < REPEAT_MS) return
    last.current = { text: data, at: now }
    const link = parseTableLink(data, env.webHosts)
    if (link) void open(link, false)
    else setProblem('That is not a Tavola table code. Look for the card on your table.')
  }

  const live = camera.state === 'ready'
  return (
    <View className="flex-1 bg-ink">
      {focused && <StatusBar style="light" />}
      {live && focused && (
        <CameraView
          style={FILL}
          facing="back"
          enableTorch={torch}
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={onScanned}
          onMountError={() => camera.setMissing(true)}
        />
      )}

      <View className={live ? 'bg-black/60' : undefined} style={{ paddingTop: insets.top + 8 }}>
        <View className="flex-row items-center justify-between px-5 pb-2">
          <IconButton
            icon={X}
            label="Close"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/start'))}
            className="border-white/25 bg-white/10"
            iconClassName="text-white"
          />
          {live && (
            <IconButton
              icon={torch ? Flashlight : FlashlightOff}
              label={torch ? 'Turn the light off' : 'Turn the light on'}
              accessibilityState={{ selected: torch }}
              onPress={() => setTorch((on) => !on)}
              className={torch ? 'border-champagne bg-champagne' : 'border-white/25 bg-white/10'}
              iconClassName={torch ? 'text-champagne-foreground' : 'text-white'}
            />
          )}
        </View>
      </View>

      {camera.state === 'ready' ? (
        <>
          <View className="flex-1 items-center justify-end bg-black/60 px-6 pb-9">
            <Text variant="hero" className="text-center text-[32px] leading-10 text-white">
              Scan your table
            </Text>
          </View>
          <Viewfinder found={busy} />
          <View className="flex-[1.4] items-center gap-4 bg-black/60 px-6 pt-9">
            {busy && <ActivityIndicator className="text-champagne" />}
            <Text accessibilityLiveRegion="polite" className="max-w-sm text-center text-white/85">
              {busy ? 'Getting your table ready' : (problem ?? HINT)}
            </Text>
          </View>
        </>
      ) : camera.state ? (
        <ScanIntro state={camera.state} onAllow={camera.ask} />
      ) : (
        <View className="flex-1" />
      )}

      <View
        className={live ? 'items-center bg-black/60 px-6' : 'items-center px-6'}
        style={{ paddingBottom: insets.bottom + 20 }}
      >
        <InkButton
          label="Type the code instead"
          icon={Keyboard}
          onPress={() => {
            setProblem(undefined)
            setTyping(true)
          }}
        />
      </View>

      <CodeSheet
        open={typing}
        busy={busy}
        error={typing ? problem : undefined}
        venue={venue?.slug}
        onClose={() => setTyping(false)}
        onSubmit={(link) => void open(link, true)}
      />
    </View>
  )
}
