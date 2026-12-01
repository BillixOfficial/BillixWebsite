import { EMAIL_RE } from '@/lib/api'

/**
 * Institutional inquiry options. The same allowlists are enforced by the API
 * (supabase/functions/api and apps/api/app/modules/organizations), so a value that
 * isn't listed here can't reach a stored record. Query parameters that preselect a
 * service or request type are matched against these lists and ignored otherwise.
 */

export const inquiryServices = [
  { id: 'workshops', label: 'Community workshops' },
  { id: 'financial-readiness-pilot', label: 'Household Financial Readiness Pilot' },
  { id: 'curriculum-licensing', label: 'Curriculum licensing' },
  { id: 'sponsored-programs', label: 'Sponsored community programs' },
  { id: 'utility-assistance', label: 'Utility assistance solutions' },
  { id: 'staff-training', label: 'Staff training' },
  { id: 'partnership', label: 'General partnership inquiry' },
  { id: 'other', label: 'Other' },
] as const

export const requestTypes = [
  { id: 'information', label: 'Information about a program or service' },
  { id: 'consultation', label: 'A consultation call' },
  { id: 'proposal', label: 'A written proposal' },
  { id: 'demonstration', label: 'A demonstration' },
  { id: 'materials', label: 'Sample materials' },
] as const

export const organizationTypes = [
  { id: 'bank-credit-union', label: 'Bank or credit union' },
  { id: 'nonprofit', label: 'Nonprofit' },
  { id: 'housing', label: 'Housing organization' },
  { id: 'workforce', label: 'Workforce development organization' },
  { id: 'government', label: 'Government agency' },
  { id: 'utility', label: 'Utility provider' },
  { id: 'education', label: 'Educational institution' },
  { id: 'corporate-sponsor', label: 'Corporate sponsor' },
  { id: 'other', label: 'Other' },
] as const

export const participantRanges = [
  { id: 'under-25', label: 'Up to 25' },
  { id: '25-100', label: '26 to 100' },
  { id: '100-500', label: '101 to 500' },
  { id: '500-plus', label: 'More than 500' },
  { id: 'unsure', label: 'Not sure yet' },
] as const

export const timelines = [
  { id: 'within-3-months', label: 'Within 3 months' },
  { id: '3-6-months', label: '3 to 6 months' },
  { id: '6-12-months', label: '6 to 12 months' },
  { id: 'exploring', label: 'Just exploring' },
] as const

export const deliveryFormats = [
  { id: 'virtual', label: 'Live virtual sessions' },
  { id: 'in-person', label: 'In person' },
  { id: 'hybrid', label: 'A mix of virtual and in person' },
  { id: 'organization-led', label: 'Our staff would teach the material' },
  { id: 'unsure', label: 'Not sure yet' },
] as const

export type InquiryService = (typeof inquiryServices)[number]['id']
export type RequestType = (typeof requestTypes)[number]['id']
export type OrganizationType = (typeof organizationTypes)[number]['id']

const ids = <T extends readonly { id: string }[]>(list: T) => list.map((x) => x.id) as T[number]['id'][]

/** Returns the value only when it's on the allowlist. */
export function pick<T extends readonly { id: string }[]>(list: T, value: string | null | undefined): T[number]['id'] | undefined {
  return value && (ids(list) as string[]).includes(value) ? (value as T[number]['id']) : undefined
}

export const labelFor = <T extends readonly { id: string; label: string }[]>(list: T, id: string | undefined) => list.find((x) => x.id === id)?.label

/** Link to the inquiry form with a service and request type preselected. */
export function inquiryHref(service?: InquiryService, request?: RequestType, orgType?: OrganizationType) {
  const q = new URLSearchParams()
  if (service) q.set('service', service)
  if (request) q.set('request', request)
  if (orgType) q.set('type', orgType)
  const s = q.toString()
  return `/organizations/contact${s ? `?${s}` : ''}`
}

/** Field limits, mirrored by the API. */
export const INQUIRY_LIMITS = {
  full_name: 120,
  organization: 160,
  job_title: 120,
  phone: 40,
  availability: 300,
  message: 4000,
  messageMin: 10,
} as const

export const PHONE_RE = /^[0-9+().\-\s xX]{7,40}$/

export interface InquiryFields {
  full_name: string
  job_title: string
  email: string
  phone: string
  organization: string
  organization_type: string
  state: string
  service: string
  request_type: string
  participants: string
  timeline: string
  delivery_format: string
  availability: string
  message: string
}

/** Client-side checks; the API repeats them (and more) before anything is stored. */
export function validateInquiry(f: InquiryFields): Record<string, string> {
  const e: Record<string, string> = {}
  if (!f.full_name.trim()) e.full_name = 'Enter your full name.'
  if (!EMAIL_RE.test(f.email.trim())) e.email = 'Enter a valid work email address.'
  if (f.phone.trim() && !PHONE_RE.test(f.phone.trim())) e.phone = 'Enter a valid phone number, or leave it blank.'
  if (!f.organization.trim()) e.organization = 'Enter your organization’s name.'
  if (!pick(inquiryServices, f.service)) e.service = 'Choose the service you’re interested in.'
  if (f.message.trim().length < INQUIRY_LIMITS.messageMin) e.message = `Please write at least ${INQUIRY_LIMITS.messageMin} characters.`
  return e
}
