import { CircleAlert, Clock, ExternalLink } from 'lucide-react-native'
import { Linking, View } from 'react-native'

import { Enter } from '@/components/motion/enter'
import { Button, Icon, Text } from '@/components/ui'
import { cn } from '@/lib/cn'

import type { Problem } from '../lib/sign-in-problem'
import { webSignInUrl } from '../lib/web-sign-in'

/** Why the form was refused. It stays until the next try, unlike a toast. */
export function FormNotice({ problem }: { problem: Problem }) {
  const warning = problem.tone === 'warning'
  const web = problem.offerWeb ? webSignInUrl() : null
  return (
    <Enter key={problem.title}>
      <View
        accessibilityRole="alert"
        accessibilityLiveRegion="assertive"
        className={cn('gap-3 rounded-3xl p-4', warning ? 'bg-warning/10' : 'bg-destructive/10')}
      >
        <View className="flex-row gap-3">
          <Icon
            as={warning ? Clock : CircleAlert}
            size={22}
            className={warning ? 'text-warning' : 'text-destructive'}
          />
          <View className="flex-1 gap-0.5">
            <Text className="font-semibold">{problem.title}</Text>
            <Text variant="label" className="font-sans">
              {problem.message}
            </Text>
          </View>
        </View>
        {web && (
          <Button
            label="Open the website"
            icon={ExternalLink}
            variant="outline"
            size="sm"
            onPress={() => void Linking.openURL(web).catch(() => undefined)}
          />
        )}
      </View>
    </Enter>
  )
}
