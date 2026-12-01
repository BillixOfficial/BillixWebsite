/**
 * Privacy-conscious event tracking.
 *
 * Billix has no analytics provider and sets no cookies. Events are recorded in
 * memory (window.billixEvents) and dispatched as a `billix:analytics` DOM event, so a
 * provider can be connected later in one place without touching pages. Nothing is
 * sent over the network today.
 *
 * Only allowlisted, non-identifying properties pass through. Names, emails, phone
 * numbers, messages and free text never do.
 */

export const analyticsEvents = [
  'organization_page_view',
  'institutional_cta_clicked',
  'program_viewed',
  'pilot_viewed',
  'resource_downloaded',
  'consultation_requested',
  'inquiry_form_started',
  'inquiry_submitted',
  'inquiry_submission_failed',
  'demo_requested',
  'licensing_inquiry',
  'sponsorship_inquiry',
] as const

export type AnalyticsEvent = (typeof analyticsEvents)[number]

const ALLOWED_PROPS = ['path', 'service', 'request_type', 'organization_type', 'segment', 'resource', 'cta', 'utm_source', 'utm_medium', 'utm_campaign', 'referrer_path', 'status'] as const
type Prop = (typeof ALLOWED_PROPS)[number]
export type AnalyticsProps = Partial<Record<Prop, string | number | undefined | null>>

const SAFE_VALUE = /^[A-Za-z0-9 _./:+-]{1,120}$/
const LOOKS_PERSONAL = /@|\d{3}[^\d]?\d{3}[^\d]?\d{4}/

/** Drops unknown keys and any value that could carry personal information. */
export function sanitizeProps(props: Record<string, unknown> = {}): Record<string, string | number> {
  const out: Record<string, string | number> = {}
  for (const key of ALLOWED_PROPS) {
    const v = props[key]
    if (typeof v === 'number' && Number.isFinite(v)) out[key] = v
    else if (typeof v === 'string' && SAFE_VALUE.test(v) && !LOOKS_PERSONAL.test(v)) out[key] = v
  }
  return out
}

export interface TrackedEvent {
  event: AnalyticsEvent
  props: Record<string, string | number>
  at: string
}

declare global {
  interface Window {
    billixEvents?: TrackedEvent[]
  }
}

export function track(event: AnalyticsEvent, props: AnalyticsProps = {}) {
  if (typeof window === 'undefined' || !(analyticsEvents as readonly string[]).includes(event)) return
  const entry: TrackedEvent = { event, props: sanitizeProps({ path: window.location.pathname, ...props }), at: new Date().toISOString() }
  const log = (window.billixEvents ??= [])
  log.push(entry)
  if (log.length > 200) log.shift()
  window.dispatchEvent(new CustomEvent('billix:analytics', { detail: entry }))
}

/** The service-specific event that accompanies an inquiry, if any. */
export function serviceEvent(service: string | undefined, request: string | undefined): AnalyticsEvent | null {
  if (request === 'demonstration' || service === 'utility-assistance') return 'demo_requested'
  if (service === 'curriculum-licensing') return 'licensing_inquiry'
  if (service === 'sponsored-programs') return 'sponsorship_inquiry'
  if (request === 'consultation') return 'consultation_requested'
  return null
}
