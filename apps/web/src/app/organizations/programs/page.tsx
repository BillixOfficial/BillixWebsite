import Link from 'next/link'
import { pageMetadata, serviceJsonLd } from '@/lib/seo'
import { getOffering, methodology, pilot, realLifeSituations, sponsorTypes, workshopTopics, licenseComponents } from '@/content/organizations'
import { CheckList, CtaLink, H2, InquiryBand, JsonLd, NavCta, OrgHero, StepList } from '@/components/organizations/org-ui'
import { TrackView } from '@/components/organizations/tracking'

const description = 'Workshops, a two-session readiness program, curriculum licensing, sponsored programs and staff training on household bills and everyday living costs.'

export const metadata = pageMetadata({
  title: 'Educational Programs: Household Financial Education for Organizations',
  description,
  path: '/organizations/programs',
})

const compare = [
  { name: 'Community Workshops', href: '/organizations/workshops', format: 'One live session', length: '60 to 90 minutes', best: 'Events, client education nights, resident programs', assess: 'Feedback form' },
  { name: 'Household Financial Readiness Pilot', href: '/organizations/financial-readiness', format: 'Two instructor-led sessions', length: '60 to 90 minutes each', best: 'A defined first program for up to 25 participants', assess: 'Pre- and post-assessments, feedback, summary report' },
  { name: 'Curriculum Licensing', href: '/organizations/curriculum-licensing', format: 'Your staff teach Billix materials', length: 'Set in the license', best: 'Organizations with ongoing classes or counseling', assess: 'Assessments included for your use' },
  { name: 'Sponsored Community Programs', href: '/organizations/sponsored-programs', format: 'Funded by a sponsor, hosted by a partner', length: 'Set with the sponsor', best: 'Banks, credit unions, utilities and foundations', assess: 'Aggregate reporting for the sponsor' },
  { name: 'Staff Training', href: '#staff-training', format: 'Live orientation', length: 'Set with you', best: 'Counselors, case managers and facilitators', assess: 'Not applicable' },
]

function ProgramSection({ id, title, lede, children, cta, more, tone }: { id: string; title: string; lede: string; children: React.ReactNode; cta: React.ReactNode; more?: { href: string; label: string }; tone?: 'paper' }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className={tone === 'paper' ? 'border-y border-line bg-paper py-16 sm:py-20' : 'py-16 sm:py-20'}>
      <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <div>
          <H2 id={`${id}-h`} lede={lede}>{title}</H2>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            {cta}
            {more && (
              <Link href={more.href} className="font-semibold text-teal-ink underline decoration-gold decoration-2 underline-offset-4 hover:decoration-4">{more.label}</Link>
            )}
          </div>
        </div>
        <div>{children}</div>
      </div>
    </section>
  )
}

export default function ProgramsPage() {
  const licensing = getOffering('curriculum-licensing')
  const sponsored = getOffering('sponsored-programs')
  const training = getOffering('staff-training')
  return (
    <>
      <TrackView events={['program_viewed', 'organization_page_view']} />
      <JsonLd data={serviceJsonLd({ name: 'Billix educational programs', description, path: '/organizations/programs' })} />
      <OrgHero
        crumbs={[{ label: 'For Organizations', href: '/organizations' }, { label: 'Educational Programs', href: '/organizations/programs' }]}
        title={<>Household financial education built for <span className="mark text-teal-night">real-life decisions.</span></>}
        lede={
          <>
            <p>Billix programs focus on the practical costs households meet every month: electricity, gas, water, sewer, trash, internet, phone and housing.</p>
            <p>They are designed to sit alongside traditional financial literacy, not replace it. Participants learn by reading sample bills, planning real expenses and practicing the conversations that solve billing problems.</p>
          </>
        }
      >
        <CtaLink cta={{ label: 'Request a proposal', request: 'proposal' }} />
        <NavCta href="/organizations/financial-readiness" label="Explore the readiness pilot" />
      </OrgHero>

      <section aria-labelledby="compare-h" className="py-16 sm:py-20">
        <div className="container-x">
          <H2 id="compare-h" lede="Every program can be customized. This is where each one usually fits.">Compare programs</H2>
          <div className="mt-8 overflow-x-auto rounded-[var(--radius-card)] border border-line bg-paper" role="region" aria-labelledby="compare-h" tabIndex={0}>
            <table className="w-full min-w-[44rem] border-collapse text-left text-[0.95rem]">
              <caption className="sr-only">Billix programs compared by format, length, best fit and assessment</caption>
              <thead className="bg-mist text-teal-deep">
                <tr>
                  {['Program', 'Format', 'Typical length', 'Best for', 'Assessment and reporting'].map((h) => (
                    <th key={h} scope="col" className="px-4 py-3 font-bold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {compare.map((r) => (
                  <tr key={r.name} className="align-top">
                    <th scope="row" className="px-4 py-4 font-semibold text-teal-deep">
                      <Link href={r.href} className="underline decoration-gold decoration-2 underline-offset-4 hover:decoration-4">{r.name}</Link>
                    </th>
                    <td className="px-4 py-4">{r.format}</td>
                    <td className="px-4 py-4">{r.length}</td>
                    <td className="px-4 py-4">{r.best}</td>
                    <td className="px-4 py-4">{r.assess}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <ProgramSection
        id="workshops"
        tone="paper"
        title="Community Workshops"
        lede="Single sessions of 60 to 90 minutes, live online or in person where scheduling allows, with practical exercises, digital participant materials and a feedback form."
        cta={<CtaLink cta={{ label: 'Request a workshop', service: 'workshops', request: 'proposal' }} size="md" />}
        more={{ href: '/organizations/workshops', label: 'See all workshop topics' }}
      >
        <p className="font-bold text-teal-deep">Workshop topics include</p>
        <CheckList items={workshopTopics.map((t) => t.title)} columns={2} className="mt-4" />
      </ProgramSection>

      <ProgramSection
        id="readiness"
        title="Household Financial Readiness Pilot"
        lede="Two instructor-led sessions for up to 25 participants, with assessments before and after and a summary report."
        cta={<CtaLink cta={{ label: 'Request pilot information', service: 'financial-readiness-pilot', request: 'information' }} size="md" />}
        more={{ href: '/organizations/financial-readiness', label: 'Explore the Financial Readiness Pilot' }}
      >
        <p className="font-bold text-teal-deep">Designed for</p>
        <CheckList items={pilot.audiences} columns={2} className="mt-4" />
      </ProgramSection>

      <ProgramSection
        id="licensing"
        tone="paper"
        title="Curriculum Licensing"
        lede={licensing.summary}
        cta={<CtaLink cta={licensing.cta} size="md" />}
        more={{ href: '/organizations/curriculum-licensing', label: 'How licensing works' }}
      >
        <p className="font-bold text-teal-deep">Possible deliverables</p>
        <CheckList items={licenseComponents.map((c) => c.title)} columns={2} className="mt-4" />
        <p className="mt-5 text-sm text-muted">Exact deliverables, customization and license terms depend on each engagement and are set in a written agreement.</p>
      </ProgramSection>

      <ProgramSection
        id="sponsored"
        title="Sponsored Community Programs"
        lede={sponsored.summary}
        cta={<CtaLink cta={{ label: 'Explore sponsorship opportunities', service: 'sponsored-programs', request: 'information' }} size="md" />}
        more={{ href: '/organizations/sponsored-programs', label: 'How sponsorship works' }}
      >
        <p className="font-bold text-teal-deep">Typical sponsors</p>
        <CheckList items={sponsorTypes} className="mt-4" />
      </ProgramSection>

      <ProgramSection
        id="staff-training"
        tone="paper"
        title="Staff Training"
        lede={training.summary}
        cta={<CtaLink cta={training.cta} size="md" />}
      >
        <p className="font-bold text-teal-deep">Includes</p>
        <CheckList items={training.deliverables} className="mt-4" />
      </ProgramSection>

      <section id="approach" aria-labelledby="approach-h" className="py-16 sm:py-20">
        <div className="container-x">
          <H2 id="approach-h" lede="Every Billix lesson follows the same sequence, from what participants already face to a plan they can act on.">Our educational approach</H2>
          <div className="mt-10"><StepList steps={methodology} /></div>
          <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_2fr]">
            <h3 className="text-xl font-extrabold text-teal-deep">Lessons are built around real situations</h3>
            <CheckList items={realLifeSituations} columns={2} />
          </div>
          <p className="mt-10 max-w-3xl text-sm text-muted">The approach describes how lessons are designed. It has not been evaluated in a formal study. Each program measures what participants learned through its own assessments.</p>
        </div>
      </section>

      <InquiryBand
        title="Find the right program for your participants."
        body="Tell us who you serve and what you want them to learn. We’ll recommend a program and send a written proposal."
        primary={{ label: 'Request a proposal', request: 'proposal' }}
        secondary={{ label: 'Schedule a consultation', request: 'consultation' }}
      />
    </>
  )
}
