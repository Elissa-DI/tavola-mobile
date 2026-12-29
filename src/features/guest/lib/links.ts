/** Which table a QR code or a link stands for. */
export interface TableLink {
  slug: string
  /** Missing on links that only open the menu. */
  code?: string
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const CODE = /^[A-Za-z0-9_-]{4,40}$/
const PATH = String.raw`\/v\/([^/?#]+)(?:\/t\/([^/?#]+))?\/?(?:[?#].*)?$`
const WEB_LINK = new RegExp(String.raw`^https?:\/\/([^/?#@\\\s]+)${PATH}`, 'i')
const APP_LINK = new RegExp(String.raw`^tavola:\/${PATH}`, 'i')

export const isSlug = (text: string) => text.length <= 100 && SLUG.test(text)
export const isTableCode = (text: string) => CODE.test(text)

/** "The Copper Tap" is how people type "the-copper-tap". */
export const toSlug = (text: string) => text.trim().toLowerCase().replace(/\s+/g, '-')

/**
 * Reads a scanned text. Only the venue and the table are taken from it, the
 * address itself is never opened. `hosts` empty means any website is accepted.
 */
export function parseTableLink(raw: string, hosts: readonly string[]): TableLink | null {
  const text = raw.trim()
  if (text.length > 500) return null

  const web = WEB_LINK.exec(text)
  if (web && hosts.length > 0 && !hosts.includes(web[1].toLowerCase())) return null

  const [slug, code] = web ? [web[2], web[3]] : (APP_LINK.exec(text)?.slice(1) ?? [])
  return checkedLink(slug, code)
}

/** Null when a part is malformed, so nothing odd ever reaches the API path. */
export function checkedLink(slug?: string, code?: string): TableLink | null {
  if (!slug || !isSlug(slug)) return null
  if (code !== undefined && !isTableCode(code)) return null
  return { slug, code }
}
