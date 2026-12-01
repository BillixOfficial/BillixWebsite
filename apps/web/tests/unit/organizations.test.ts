/** Inquiry allowlists, validation, analytics privacy and campaign attribution. */
import { describe, expect, it } from 'vitest'
import { inquiryHref, inquiryServices, pick, requestTypes, validateInquiry, type InquiryFields } from '@/lib/inquiry'
import { sanitizeProps, serviceEvent } from '@/lib/analytics'
import { attributionFrom, cleanPath, cleanUtm } from '@/lib/attribution'

const base: InquiryFields = {
  full_name: 'Pat Doe', job_title: '', email: 'pat@example.org', phone: '', organization: 'Example Community Action', organization_type: '',
  state: '', service: 'workshops', request_type: 'information', participants: '', timeline: '', delivery_format: '', availability: '', message: 'We would like a winter utility workshop.',
}

describe('inquiry options', () => {
  it('accepts only allowlisted query values', () => {
    expect(pick(inquiryServices, 'curriculum-licensing')).toBe('curriculum-licensing')
    expect(pick(inquiryServices, '<script>')).toBeUndefined()
    expect(pick(requestTypes, 'proposal')).toBe('proposal')
    expect(pick(requestTypes, null)).toBeUndefined()
  })

  it('builds contextual links that preselect a service', () => {
    expect(inquiryHref('financial-readiness-pilot', 'information')).toBe('/organizations/contact?service=financial-readiness-pilot&request=information')
    expect(inquiryHref(undefined, 'proposal')).toBe('/organizations/contact?request=proposal')
    expect(inquiryHref()).toBe('/organizations/contact')
  })

  it('validates required fields, email, phone and service', () => {
    expect(validateInquiry(base)).toEqual({})
    const bad = validateInquiry({ ...base, full_name: ' ', email: 'nope', phone: 'call me', organization: '', service: 'free-money', message: 'short' })
    expect(Object.keys(bad).sort()).toEqual(['email', 'full_name', 'message', 'organization', 'phone', 'service'])
    expect(validateInquiry({ ...base, phone: '(517) 555-0142 x12' })).toEqual({})
  })
})

describe('analytics', () => {
  it('drops personal information and unknown properties', () => {
    const out = sanitizeProps({ path: '/organizations', service: 'workshops', email: 'pat@example.org', name: 'Pat', message: 'hello', utm_source: 'pat@example.org', cta: 'Call 517-555-0142' })
    expect(out).toEqual({ path: '/organizations', service: 'workshops' })
  })

  it('maps services to their conversion events', () => {
    expect(serviceEvent('utility-assistance', 'information')).toBe('demo_requested')
    expect(serviceEvent('curriculum-licensing', 'proposal')).toBe('licensing_inquiry')
    expect(serviceEvent('sponsored-programs', 'consultation')).toBe('sponsorship_inquiry')
    expect(serviceEvent('workshops', 'consultation')).toBe('consultation_requested')
    expect(serviceEvent('workshops', 'proposal')).toBeNull()
  })
})

describe('campaign attribution', () => {
  it('keeps clean UTM values and the external referrer host', () => {
    const a = attributionFrom('https://billixapp.com/organizations/financial-institutions?utm_source=email&utm_medium=outreach&utm_campaign=banks-2026q4', 'https://www.linkedin.com/feed/')
    expect(a).toEqual({ landing_path: '/organizations/financial-institutions', utm_source: 'email', utm_medium: 'outreach', utm_campaign: 'banks-2026q4', referrer_host: 'linkedin.com' })
  })

  it('ignores internal referrers and unsafe values', () => {
    const a = attributionFrom('https://billixapp.com/?utm_source=%3Cscript%3E&utm_term=ok', 'https://billixapp.com/learn')
    expect(a).toEqual({ landing_path: '/', utm_term: 'ok' })
    expect(cleanUtm('a'.repeat(101))).toBeUndefined()
    expect(cleanPath('/organizations/../x?y')).toBeUndefined()
    expect(cleanPath('javascript:alert(1)')).toBeUndefined()
  })
})
