/**
 * A soft shadow for things that gain or lose it while on screen. Shadow classes
 * set CSS variables, and NativeWind rebuilds a view that starts to use one later.
 */
export const softShadow = { boxShadow: '0 1px 3px rgba(0, 0, 0, 0.12)' } as const
