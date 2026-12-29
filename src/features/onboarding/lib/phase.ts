/** Where a part of a longer animation is, from 0 to 1, slowing down at the end. */
export function phase(clock: number, start: number, duration: number): number {
  'worklet'
  const t = Math.min(1, Math.max(0, (clock - start) / duration))
  return 1 - (1 - t) ** 3
}
