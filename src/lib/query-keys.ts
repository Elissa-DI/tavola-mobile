/** Every React Query key, in one place. The names match the web app. */
type Filters = object | undefined
const scoped = <const T extends readonly unknown[]>(...parts: T) => parts

export const queryKeys = {
  me: scoped('me'),
  accountProfile: scoped('account', 'profile'),
  notifications: { all: scoped('notifications') },
  menu: {
    categories: scoped('menu', 'categories'),
    items: scoped('menu', 'items'),
  },
  tables: { all: scoped('tables') },
  orders: {
    all: scoped('orders'),
    list: (filters?: Filters) => scoped('orders', 'list', filters),
    detail: (id: string) => scoped('orders', 'detail', id),
    board: scoped('orders', 'board'),
    myTickets: scoped('tickets', 'mine'),
    calls: scoped('calls'),
    availability: scoped('waiter-availability'),
  },
  bills: { detail: (id: string) => scoped('bills', id) },
  venueSettings: scoped('venue-settings'),
  shifts: { mine: scoped('shifts', 'mine') },
  guest: {
    menu: (slug: string) => scoped('guest', 'menu', slug),
    table: (slug: string, code: string) => scoped('guest', 'table', slug, code),
    order: (slug: string, token: string) => scoped('guest', 'order', slug, token),
  },
} as const
