'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { site } from '@/config/site'
import { states } from '@/content/states'
import { apiAvailable, apiPost } from '@/lib/api'
import { serviceEvent, track } from '@/lib/analytics'
import { internalReferrerPath, readAttribution } from '@/lib/attribution'
import {
  deliveryFormats,
  INQUIRY_LIMITS as L,
  inquiryServices,
  organizationTypes,
  participantRanges,
  pick,
  requestTypes,
  timelines,
  validateInquiry,
  type InquiryFields,
  type InquiryService,
  type RequestType,
} from '@/lib/inquiry'
import { Button } from '@/components/ui/primitives'
import { Field, FormStatus, Honeypot, Input, Select, Textarea } from '@/components/forms/fields'

type Status = 'idle' | 'loading' | 'success' | 'error'

const headings: Record<RequestType, string> = {
  information: 'Tell us what you’re looking for',
  consultation: 'Request a consultation',
  proposal: 'Request a proposal',
  demonstration: 'Request a demonstration',
  materials: 'Request sample materials',
}

const empty: InquiryFields = {
  full_name: '',
  job_title: '',
  email: '',
  phone: '',
  organization: '',
  organization_type: '',
  state: '',
  service: '',
  request_type: 'information',
  participants: '',
  timeline: '',
  delivery_format: '',
  availability: '',
  message: '',
}
type Fields = InquiryFields
const ORDER: (keyof Fields)[] = ['full_name', 'email', 'phone', 'organization', 'service', 'message']

/** The JSON body for the API: only filled-in fields, plus attribution for this visit. */
export function inquiryPayload(f: Fields, website: string) {
  const body: Record<string, string> = { website }
  for (const [k, v] of Object.entries(f)) {
    const t = v.trim()
    if (t) body[k] = k === 'email' ? t.toLowerCase() : t
  }
  const attr = readAttribution()
  for (const [k, v] of Object.entries(attr)) if (v) body[k] = v
  const from = internalReferrerPath()
  if (from) body.source_path = from
  return body
}

export function InquiryForm() {
  const params = useSearchParams()
  const initialService = pick(inquiryServices, params.get('service'))
  const initialRequest = pick(requestTypes, params.get('request')) ?? 'information'
  const initialType = pick(organizationTypes, params.get('type'))
  const [f, setF] = useState<Fields>({ ...empty, service: initialService ?? '', request_type: initialRequest, organization_type: initialType ?? '' })
  // Links such as "Request a proposal" can be clicked while this page is already open.
  // Follow them without clearing what the visitor has typed (React's pattern for
  // adjusting state when an input changes, rather than an effect).
  const query = params.toString()
  const [seenQuery, setSeenQuery] = useState(query)
  if (query !== seenQuery) {
    setSeenQuery(query)
    setF((prev) => ({ ...prev, service: initialService ?? prev.service, request_type: initialRequest, organization_type: initialType ?? prev.organization_type }))
  }
  const [hp, setHp] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [reference, setReference] = useState<string | null>(null)
  const started = useRef(false)
  const sending = useRef(false)
  const formRef = useRef<HTMLFormElement>(null)
  const doneRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (status === 'success') doneRef.current?.focus()
  }, [status])

  if (!apiAvailable()) {
    return (
      <div className="rounded-xl border border-dashed border-line bg-paper p-5 text-[0.98rem]">
        <p className="font-semibold text-teal-deep">The inquiry form isn’t connected in this environment.</p>
        <p className="mt-2 text-muted">
          Email <a className="font-semibold text-teal-ink underline" href={`mailto:${site.email}`}>{site.email}</a> with your name, organization, the service you’re interested in and a few lines about your participants. We reply within two business days.
        </p>
      </div>
    )
  }

  if (status === 'success') {
    return (
      <div role="status" className="rounded-[var(--radius-card)] bg-cash-soft/70 p-6 sm:p-8">
        <h2 ref={doneRef} tabIndex={-1} className="text-2xl font-extrabold text-teal-deep outline-none">Thank you. Your inquiry is in.</h2>
        {reference && <p className="mt-2 text-ink">Your reference number is <strong className="font-mono">{reference}</strong>.</p>}
        <h3 className="mt-6 font-bold text-teal-deep">What happens next</h3>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-ink">
          <li>A member of the Billix team replies by email from {site.email} within two business days.</li>
          <li>We set up a short conversation about your participants, goals and timeline{f.availability ? ', using the times you suggested' : ''}.</li>
          <li>If there’s a fit, we send a written proposal with scope and pricing.</li>
        </ol>
        <p className="mt-6 text-muted">
          While you wait, you can review our <Link href="/organizations/resources" className="font-semibold text-teal-ink underline">sample materials</Link>.
        </p>
      </div>
    )
  }

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value })
  const onFocus = () => {
    if (started.current) return
    started.current = true
    track('inquiry_form_started', { service: f.service || undefined, request_type: f.request_type })
  }
  const describe = (id: string, hasHint: boolean) => (errors[id] ? `inq-${id}-error` : hasHint ? `inq-${id}-hint` : undefined)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (sending.current) return
    const v = validateInquiry(f)
    setErrors(v)
    if (Object.keys(v).length) {
      setStatus('error')
      setMessage('Please fix the highlighted fields.')
      const first = ORDER.find((k) => v[k])
      if (first) formRef.current?.querySelector<HTMLElement>(`#inq-${first}`)?.focus()
      return
    }
    sending.current = true
    setStatus('loading')
    setMessage('')
    const body = inquiryPayload(f, hp)
    const res = await apiPost<{ reference?: string }>('/v1/organizations/inquiries', body)
    sending.current = false
    const props = { service: f.service, request_type: f.request_type, organization_type: f.organization_type || undefined, utm_source: body.utm_source, utm_medium: body.utm_medium, utm_campaign: body.utm_campaign, referrer_path: body.source_path }
    if (res.ok) {
      setReference(res.data?.reference ?? null)
      setStatus('success')
      track('inquiry_submitted', props)
      const extra = serviceEvent(f.service, f.request_type)
      if (extra) track(extra, props)
    } else {
      setStatus('error')
      setMessage(res.status === 0 ? `${res.message} You can also email ${site.email}.` : res.message)
      setErrors(res.fields)
      track('inquiry_submission_failed', { service: f.service, request_type: f.request_type, status: String(res.status) })
    }
  }

  const req = f.request_type as RequestType
  const wantsMeeting = req === 'consultation' || req === 'demonstration'

  return (
    <form ref={formRef} onSubmit={onSubmit} onFocus={onFocus} noValidate aria-labelledby="inquiry-heading" className="relative">
      <h2 id="inquiry-heading" className="text-2xl font-extrabold text-teal-deep">{headings[req] ?? headings.information}</h2>
      <p className="mt-2 text-muted">Fields marked “optional” can be left blank. Everything else is required.</p>
      <Honeypot value={hp} onChange={setHp} />

      <fieldset className="mt-8 grid gap-5 sm:grid-cols-2">
        <legend className="mb-4 text-lg font-bold text-teal-deep">About you</legend>
        <Field id="inq-full_name" label="Full name" error={errors.full_name}>
          <Input id="inq-full_name" autoComplete="name" required value={f.full_name} onChange={set('full_name')} maxLength={L.full_name} error={errors.full_name} />
        </Field>
        <Field id="inq-job_title" label="Job title" optional>
          <Input id="inq-job_title" autoComplete="organization-title" value={f.job_title} onChange={set('job_title')} maxLength={L.job_title} />
        </Field>
        <Field id="inq-email" label="Work email" error={errors.email}>
          <Input id="inq-email" type="email" autoComplete="email" required value={f.email} onChange={set('email')} maxLength={254} error={errors.email} />
        </Field>
        <Field id="inq-phone" label="Phone" optional error={errors.phone}>
          <Input id="inq-phone" type="tel" autoComplete="tel" value={f.phone} onChange={set('phone')} maxLength={L.phone} error={errors.phone} />
        </Field>
      </fieldset>

      <fieldset className="mt-8 grid gap-5 sm:grid-cols-2">
        <legend className="mb-4 text-lg font-bold text-teal-deep">Your organization</legend>
        <div className="sm:col-span-2">
          <Field id="inq-organization" label="Organization name" error={errors.organization}>
            <Input id="inq-organization" autoComplete="organization" required value={f.organization} onChange={set('organization')} maxLength={L.organization} error={errors.organization} />
          </Field>
        </div>
        <Field id="inq-organization_type" label="Organization type" optional>
          <Select id="inq-organization_type" value={f.organization_type} onChange={set('organization_type')}>
            <option value="">Choose one</option>
            {organizationTypes.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </Select>
        </Field>
        <Field id="inq-state" label="State" optional>
          <Select id="inq-state" value={f.state} onChange={set('state')}>
            <option value="">Choose a state</option>
            {states.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
          </Select>
        </Field>
      </fieldset>

      <fieldset className="mt-8 grid gap-5 sm:grid-cols-2">
        <legend className="mb-4 text-lg font-bold text-teal-deep">What you’re looking for</legend>
        <Field id="inq-service" label="Service of interest" error={errors.service}>
          <Select id="inq-service" required value={f.service} onChange={set('service')} error={errors.service} aria-describedby={describe('service', false)}>
            <option value="">Choose a service</option>
            {inquiryServices.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </Select>
        </Field>
        <Field id="inq-request_type" label="What would you like?">
          <Select id="inq-request_type" value={f.request_type} onChange={set('request_type')}>
            {requestTypes.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </Select>
        </Field>
        <Field id="inq-participants" label="Estimated participants" optional>
          <Select id="inq-participants" value={f.participants} onChange={set('participants')}>
            <option value="">Choose a range</option>
            {participantRanges.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </Select>
        </Field>
        <Field id="inq-timeline" label="Program timeline" optional>
          <Select id="inq-timeline" value={f.timeline} onChange={set('timeline')}>
            <option value="">Choose a timeline</option>
            {timelines.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </Select>
        </Field>
        <Field id="inq-delivery_format" label="Preferred delivery format" optional>
          <Select id="inq-delivery_format" value={f.delivery_format} onChange={set('delivery_format')}>
            <option value="">Choose a format</option>
            {deliveryFormats.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </Select>
        </Field>
        <Field id="inq-availability" label="Preferred meeting times" optional hint={wantsMeeting ? 'Suggest a few days and times, with your time zone. We’ll confirm a time by email.' : 'If you’d like a call, suggest a few days and times.'}>
          <Input id="inq-availability" value={f.availability} onChange={set('availability')} maxLength={L.availability} placeholder="e.g. Tue or Thu afternoons, Eastern" aria-describedby={describe('availability', true)} />
        </Field>
        <div className="sm:col-span-2">
          <Field id="inq-message" label="Message" error={errors.message} hint="Tell us about your participants, your goals and any dates we should know about. Please don’t include personal or financial information about the people you serve.">
            <Textarea id="inq-message" required value={f.message} onChange={set('message')} maxLength={L.message} error={errors.message} aria-describedby={describe('message', true)} className="min-h-40" />
          </Field>
          <p className="mt-1 text-right text-xs text-muted" aria-live="off">{f.message.length} / {L.message}</p>
        </div>
      </fieldset>

      <div className="mt-6 flex flex-col gap-4">
        <div aria-live="polite">{status === 'error' && <FormStatus status="error" message={message} />}</div>
        <p className="text-sm text-muted">
          We use these details only to respond to your inquiry. See our <Link href="/legal/privacy" className="underline">privacy policy</Link>.
        </p>
        <Button type="submit" size="lg" disabled={status === 'loading'} aria-busy={status === 'loading'} className="self-start">
          {status === 'loading' ? 'Sending…' : 'Send inquiry'}
        </Button>
      </div>
    </form>
  )
}

export type { InquiryService }
