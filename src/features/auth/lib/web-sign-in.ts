import { env } from '@/config/env'

/** The sign-in page of the website, or null when the build does not know it. */
export function webSignInUrl(): string | null {
  const host = env.webHosts[0]
  if (!host) return null
  const local = /^(localhost|\d+\.\d+\.\d+\.\d+)(:|$)/.test(host)
  return `${local ? 'http' : 'https'}://${host}/sign-in`
}
