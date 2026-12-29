import { useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { ArrowRight, Check } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { BackHandler, Pressable, useWindowDimensions, View } from 'react-native'
import Animated, {
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useDerivedValue,
  useSharedValue,
} from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { scheduleOnRN } from 'react-native-worklets'

import { Button, Text } from '@/components/ui'
import { useApp } from '@/store/app.store'

import { OrderArt } from '../components/art/order-art'
import { ScanArt } from '../components/art/scan-art'
import { TeamArt } from '../components/art/team-art'
import { ArtStage } from '../components/art-stage'
import { IntroPage } from '../components/intro-page'
import { PageDots } from '../components/page-dots'
import { PAGES } from '../constants/pages'

const ART = { scan: ScanArt, order: OrderArt, team: TeamArt }
const LAST = PAGES.length - 1
const SKIP_ROW = 52

/** The three introduction pages, shown once. */
export function OnboardingScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const { width, height, fontScale } = useWindowDimensions()
  const pager = useAnimatedRef<Animated.ScrollView>()
  const [page, setPage] = useState(0)

  const x = useSharedValue(0)
  const progress = useDerivedValue(() => x.value / width)
  const onScroll = useAnimatedScrollHandler((event) => {
    x.value = event.contentOffset.x
  })
  useAnimatedReaction(
    () => Math.min(LAST, Math.max(0, Math.round(progress.value))),
    (now, before) => {
      if (now !== before) scheduleOnRN(setPage, now)
    },
  )

  const goTo = (index: number) => pager.current?.scrollTo({ x: index * width, animated: true })
  const finish = () => {
    router.replace('/start')
    useApp.getState().finishOnboarding()
  }

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (page === 0) return false
      pager.current?.scrollTo({ x: (page - 1) * width, animated: true })
      return true
    })
    return () => sub.remove()
  }, [page, pager, width])

  const top = insets.top + SKIP_ROW
  // Large text needs the room more than the drawing does.
  const artHeight = Math.min(460, height * (fontScale > 1.15 ? 0.36 : 0.46))

  return (
    <View className="flex-1 overflow-hidden bg-background">
      <StatusBar style="light" />
      <ArtStage progress={progress} width={width} bottom={top + artHeight + 28} />

      <Animated.ScrollView
        ref={pager}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={onScroll}
      >
        {PAGES.map((item, i) => (
          <IntroPage
            key={item.key}
            title={item.title}
            body={item.body}
            art={ART[item.key]}
            index={i}
            progress={progress}
            active={page === i}
            width={width}
            top={top}
            artHeight={artHeight}
          />
        ))}
      </Animated.ScrollView>

      {page < LAST && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Skip the introduction"
          onPress={finish}
          className="absolute right-3 h-11 justify-center px-4"
          style={{ top: insets.top + 4 }}
        >
          <Text className="font-semibold text-base text-white">Skip</Text>
        </Pressable>
      )}

      <View
        className="w-full max-w-lg flex-row items-center justify-between self-center px-7 pt-4"
        style={{ paddingBottom: Math.max(insets.bottom, 24) }}
      >
        <View accessible accessibilityLabel={`Page ${page + 1} of ${PAGES.length}`}>
          <PageDots count={PAGES.length} progress={progress} />
        </View>
        <Button
          label={page === LAST ? 'Done' : 'Next'}
          trailingIcon={page === LAST ? Check : ArrowRight}
          onPress={() => (page === LAST ? finish() : goTo(page + 1))}
          className="min-w-36 rounded-full"
        />
      </View>
    </View>
  )
}
