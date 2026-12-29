import { View } from 'react-native'

import { Icon, Text } from '@/components/ui'
import { cn } from '@/lib/cn'

import type { MenuTag } from '../lib/menu-tags'

/** Diets or allergens, each with its small drawing. */
export function TagList({ tags, small }: { tags: MenuTag[]; small?: boolean }) {
  return (
    <View className="flex-row flex-wrap gap-x-4 gap-y-1.5">
      {tags.map((tag) => (
        <View key={tag.key} className="flex-row items-center gap-1.5">
          <Icon as={tag.icon} size={small ? 14 : 18} className="text-primary" />
          <Text
            variant={small ? 'caption' : 'label'}
            className={cn(small && 'font-medium text-primary')}
          >
            {tag.label}
          </Text>
        </View>
      ))}
    </View>
  )
}
