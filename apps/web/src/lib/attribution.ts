/**
 * Campaign attribution for institutional inquiries.
 *
 * On the first page of a visit, UTM parameters and the host of an external referrer
 * are kept in sessionStorage (cleared when the tab closes; no cookies, nothing
 * persistent). They're attached to an inquiry only when the visitor submits it, so
 * Billix can tell outreach emails, LinkedIn, proposals and search apart.
 */

export const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const
export type UtmKey = (typeof UTM_KEYS)[number]

export interface Attribution {
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  utm_content?: string
  utm_term?: string
  referrer_host?: string
  landing_path?: string
}

const STORAGE_KEY = 'billix_attribution'
const UTM_VALUE = /^[A-Za-z0-9._\-+ ]{1,100}$/
const HOST = /^[a-z0-9.-]{1,100}$/
const PATH = /^\/[A-Za-z0-9\-._~/]{0,199}$/

export const cleanUtm = (v: string | null | undefined) => (v && UTM_VALUE.test(v.trim()) ? v.trim() : undefined)
export const cleanHost = (v: string | null | undefined) => (v && HOST.test(v) ? v : undefined)
export const cleanPath = (v: string | null | undefined) => (v && PATH.test(v) ? v : undefined)

/** Builds attribution from a landing URL and referrer. Pure, so it can be tested. */
export function attributionFrom(href: string, referrer: string): Attribution {
  const url = new URL(href)
  const out: Attribution = { landing_path: cleanPath(url.pathname) }
  for (const k of UTM_KEYS) {
    const v = cleanUtm(url.searchParams.get(k))
    if (v) out[k] = v
  }
  if (referrer) {
    try {
      const r = new URL(referrer)
      if (r.host !== url.host) out.referrer_host = cleanHost(r.hostname.replace(/^www\./, ''))
    } catch {
      /* ignore malformed referrers */
    }
  }
  return out
}

/** Records attribution once per visit. Later pages in the same visit don't overwrite it. */
export function captureAttribution() {
  if (typeof window === 'undefined') return
  try {
    const existing = window.sessionStorage.getItem(STORAGE_KEY)
    const next = attributionFrom(window.location.href, document.referrer)
    const hasCampaign = UTM_KEYS.some((k) => next[k])
    // A new campaign link replaces the earlier one; otherwise keep the first landing.
    if (!existing || hasCampaign) window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    /* storage can be disabled; attribution is optional */
  }
}

export function readAttribution(): Attribution {
  if (typeof window === 'undefined') return {}
  try {
    const raw = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) ?? '{}') as Record<string, unknown>
    const out: Attribution = {}
    for (const k of UTM_KEYS) {
      const v = cleanUtm(typeof raw[k] === 'string' ? (raw[k] as string) : undefined)
      if (v) out[k] = v
    }
    const host = cleanHost(typeof raw.referrer_host === 'string' ? raw.referrer_host : undefined)
    if (host) out.referrer_host = host
    const landing = cleanPath(typeof raw.landing_path === 'string' ? raw.landing_path : undefined)
    if (landing) out.landing_path = landing
    return out
  } catch {
    return {}
  }
}

const PREV_KEY = 'billix_prev_path'
const CURRENT_KEY = 'billix_current_path'

/**
 * Remembers the previous page of this visit. document.referrer doesn't change on
 * client-side navigation, so the layout calls this on every route change.
 */
export function recordPath(pathname: string) {
  if (typeof window === 'undefined') return
  try {
    const current = window.sessionStorage.getItem(CURRENT_KEY)
    if (current === pathname) return
    if (current) window.sessionStorage.setItem(PREV_KEY, current)
    window.sessionStorage.setItem(CURRENT_KEY, pathname)
  } catch {
    /* storage can be disabled */
  }
}

/** The internal page the visitor came from, when it's on this site. */
export function internalReferrerPath(): string | undefined {
  if (typeof window === 'undefined') return undefined
  try {
    const prev = cleanPath(window.sessionStorage.getItem(PREV_KEY))
    if (prev && window.sessionStorage.getItem(CURRENT_KEY) === window.location.pathname) return prev
  } catch {
    /* fall back to the referrer */
  }
  if (!document.referrer) return undefined
  try {
    const r = new URL(document.referrer)
    return r.host === window.location.host ? cleanPath(r.pathname) : undefined
  } catch {
    return undefined
  }
}
