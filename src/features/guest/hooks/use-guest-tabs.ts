import { BellRing, ReceiptText, ShoppingBag, UtensilsCrossed } from 'lucide-react-native'

import type { TabSpec } from '@/components/layout'

import { cartCount } from '../lib/cart-lines'
import { useCart } from '../store/cart.store'
import { useMyOrders } from '../store/orders.store'
import { useOrderStates } from './use-guest-queries'

/** The bottom tabs of the guest portal. */
export function useGuestTabs(): TabSpec[] {
  const picked = useCart((s) => cartCount(s.lines))
  const orders = useMyOrders((s) => s.orders)
  const unfinished = orders.filter((o) => !o.finished)
  useOrderStates(unfinished, { fast: false }) // marks them finished when they are

  return [
    { name: 'menu', label: 'Menu', icon: UtensilsCrossed },
    { name: 'cart', label: 'Cart', icon: ShoppingBag, count: picked },
    { name: 'my-orders', label: 'Orders', icon: ReceiptText, count: unfinished.length },
    { name: 'help', label: 'Waiter', icon: BellRing },
  ]
}
