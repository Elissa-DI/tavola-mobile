import { Search, X } from 'lucide-react-native'
import { Pressable, TextInput, View } from 'react-native'

import { Icon } from '@/components/ui'
import { cn } from '@/lib/cn'

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search',
  className,
}: {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
}) {
  return (
    <View
      className={cn(
        'h-12 flex-row items-center gap-3 rounded-full border border-border bg-card px-4',
        className,
      )}
    >
      <Icon as={Search} size={18} className="text-muted-foreground" />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        accessibilityLabel={placeholder}
        placeholderClassName="text-muted-foreground"
        autoCorrect={false}
        returnKeyType="search"
        className="min-w-0 flex-1 font-sans text-base leading-5 text-foreground web:outline-none"
      />
      {value.length > 0 && (
        <Pressable
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          onPress={() => onChange('')}
        >
          <Icon as={X} size={18} className="text-muted-foreground" />
        </Pressable>
      )}
    </View>
  )
}
