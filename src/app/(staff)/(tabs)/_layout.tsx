import { Tabs } from 'expo-router/js-tabs'

import { TabBar } from '@/components/layout'
import { useStaffTabs } from '@/features/orders'

export default function StaffTabs() {
  const tabs = useStaffTabs()
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <TabBar {...props} tabs={tabs} />}
    >
      {['home', 'orders', 'new-order', 'tables', 'profile'].map((name) => (
        <Tabs.Screen key={name} name={name} />
      ))}
    </Tabs>
  )
}
