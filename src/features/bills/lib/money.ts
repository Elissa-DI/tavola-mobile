/** "12,50" or "12.5" as cents. Empty is 0, anything that is not an amount is null. */
export function toCents(text: string): number | null {
  const value = text.trim().replace(',', '.')
  if (value === '') return 0
  return /^\d{1,9}(\.\d{1,2})?$/.test(value) ? Math.round(Number(value) * 100) : null
}

export const toAmount = (cents: number) => (cents / 100).toFixed(2)
