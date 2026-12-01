import { Suspense } from 'react'
import { Clock, Mail, ShieldCheck } from 'lucide-react'
import { site } from '@/config/site'
import { pageMetadata } from '@/lib/seo'
import { InquiryForm } from '@/components/organizations/inquiry-form'
import { OrgHero } from '@/components/organizations/org-ui'
import { TrackView } from '@/components/organizations/tracking'

export const metadata = pageMetadata({
  title: 'Contact Our Team: Programs and Proposals for Organizations',
  description: 'Request a consultation, a written proposal, a demonstration or sample materials from Billix. Business inquiries from organizations of every kind.',
  path: '/organizations/contact',
})

const notThis = ['Social Security numbers', 'Account numbers or bank details', 'Utility statements or bills', 'Income, eligibility or medical documents']

export default function OrganizationContactPage() {
  return (
    <>
      <TrackView events={['organization_page_view']} />
      <OrgHero
        crumbs={[{ label: 'For Organizations', href: '/organizations' }, { label: 'Contact Our Team', href: '/organizations/contact' }]}
        title="Contact our team"
        lede={<p>Tell us about your organization and the people you serve. We’ll reply within two business days to set up a conversation, and send a written proposal when there’s a fit.</p>}
      />
      <section className="bg-cream py-14 sm:py-16">
        <div className="container-x grid gap-10 lg:grid-cols-[1.55fr_1fr] lg:gap-14">
          <div className="rounded-[var(--radius-panel)] border border-line bg-paper p-5 sm:p-8">
            <Suspense fallback={<p className="text-muted">Loading the inquiry form. If it doesn’t appear, email <a className="font-semibold text-teal-ink underline" href={`mailto:${site.email}`}>{site.email}</a>.</p>}>
              <InquiryForm />
            </Suspense>
          </div>
          <aside className="space-y-8" aria-label="About your inquiry">
            <div>
              <h2 className="text-xl font-extrabold text-teal-deep">What happens next</h2>
              <ol className="mt-4 space-y-4">
                {[
                  ['You get a reference number', 'It appears on screen as soon as your inquiry is received.'],
                  ['We reply within two business days', `From ${site.email}, to the work email you provide.`],
                  ['A short conversation', 'About your participants, goals, timeline and delivery format.'],
                  ['A written proposal', 'Scope, deliverables, schedule and itemized pricing.'],
                ].map(([t, b], i) => (
                  <li key={t} className="flex gap-4">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-teal-deep font-mono text-sm font-bold text-cream" aria-hidden>{i + 1}</span>
                    <div>
                      <h3 className="font-bold text-teal-deep">{t}</h3>
                      <p className="text-[0.96rem] text-muted">{b}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="border-t border-line pt-6">
              <h2 className="text-xl font-extrabold text-teal-deep">Scheduling a consultation</h2>
              <p className="mt-2 text-[0.98rem] text-muted">Choose “A consultation call” and suggest a few times in the form. We’ll confirm a time and send a video link by email.</p>
            </div>
            <div className="flex gap-4 border-t border-line pt-6">
              <Mail className="mt-1 size-5 shrink-0 text-teal" aria-hidden />
              <div>
                <h2 className="font-bold text-teal-deep">Prefer email?</h2>
                <a href={`mailto:${site.email}`} className="text-teal-ink underline">{site.email}</a>
              </div>
            </div>
            <div className="flex gap-4">
              <Clock className="mt-1 size-5 shrink-0 text-teal" aria-hidden />
              <div>
                <h2 className="font-bold text-teal-deep">Response time</h2>
                <p className="text-muted">Within two business days.</p>
              </div>
            </div>
            <div className="flex gap-4 rounded-[var(--radius-card)] bg-gold-soft/60 p-5">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-teal-deep" aria-hidden />
              <div>
                <h2 className="font-bold text-teal-deep">Business contact details only</h2>
                <p className="mt-1 text-[0.95rem] text-ink">This form is for organizations. Please don’t send personal information about the households you serve, including:</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-[0.95rem] text-ink">
                  {notThis.map((x) => <li key={x}>{x}</li>)}
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
