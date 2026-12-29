import { Tabs } from 'expo-router/js-tabs'

import { TabBar } from '@/components/layout'
import { useGuestTabs } from '@/features/guest'

export default function GuestTabs() {
  const tabs = useGuestTabs()
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <TabBar {...props} tabs={tabs} />}
    >
      {['menu', 'cart', 'my-orders', 'help'].map((name) => (
        <Tabs.Screen key={name} name={name} />
      ))}
    </Tabs>
  )
}
