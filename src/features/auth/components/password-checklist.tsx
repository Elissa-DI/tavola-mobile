import { Check } from 'lucide-react-native'
import { View } from 'react-native'

import { Icon, Text } from '@/components/ui'
import { cn } from '@/lib/cn'

import { PASSWORD_RULES } from '../schemas/auth.schema'

/** The password rules, ticked off while typing. */
export function PasswordChecklist({ value }: { value: string }) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {PASSWORD_RULES.map((rule) => {
        const ok = rule.test(value)
        return (
          <View
            key={rule.id}
            accessible
            accessibilityLabel={`${rule.label}: ${ok ? 'done' : 'missing'}`}
            className={cn(
              'flex-row items-center gap-1.5 rounded-full px-3 py-1.5',
              ok ? 'bg-success/10' : 'bg-muted',
            )}
          >
            {ok && <Icon as={Check} size={13} strokeWidth={3} className="text-success" />}
            <Text variant="caption" className={ok ? 'text-success' : 'text-muted-foreground'}>
              {rule.label}
            </Text>
          </View>
        )
      })}
    </View>
  )
}
