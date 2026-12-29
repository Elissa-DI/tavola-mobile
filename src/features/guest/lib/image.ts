import { env } from '@/config/env'

/** Uploaded photos can come as a path on the API host, links from elsewhere are complete. */
export function imageLink(url: string | undefined): string | null {
  if (!url) return null
  if (/^https?:\/\//i.test(url)) return url
  const host = /^https?:\/\/[^/]+/i.exec(env.apiBaseUrl)?.[0]
  return host && url.startsWith('/') ? `${host}${url}` : null
}
