import { isAxiosError } from 'axios'

import type { LineProblem } from '../interfaces'

/**
 * Which lines of an order the server refused, by position. Null when it failed
 * for another reason.
 */
export function refusedLines(error: unknown): Map<number, LineProblem> | null {
  if (!isAxiosError(error)) return null
  const detail = (error.response?.data as { error?: unknown } | undefined)?.error as
    { code?: string; lines?: (LineProblem & { index: number })[] } | undefined
  if (detail?.code !== 'lines_refused' || !detail.lines?.length) return null
  return new Map(
    detail.lines.map(({ index, code, message }) => [
      index,
      { code, message: message.charAt(0).toUpperCase() + message.slice(1) },
    ]),
  )
}
