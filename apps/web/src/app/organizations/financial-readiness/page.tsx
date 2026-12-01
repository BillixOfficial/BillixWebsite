import Link from 'next/link'
import { FileText } from 'lucide-react'
import { pageMetadata, serviceJsonLd } from '@/lib/seo'
import { engagementSteps, pilot, resources } from '@/content/organizations'
import { CheckList, CtaLink, GlancePanel, H2, InquiryBand, JsonLd, NavCta, NumberedSteps, OrgHero, TitledGrid } from '@/components/organizations/org-ui'
import { TrackedAnchor, TrackView } from '@/components/organizations/tracking'

const description = 'A two-session program on household expenses, reading bills and finding affordability resources, with assessments and a summary report for your organization.'

export const metadata = pageMetadata({
  title: 'Household Financial Readiness Pilot',
  description,
  path: '/organizations/financial-readiness',
  socialTitle: 'The Billix Household Financial Readiness Pilot',
})

const samples = ['pilot-overview', 'sample-lesson', 'expense-worksheet', 'sample-outcomes-report'].map((id) => resources.find((r) => r.id === id)!)

export default function FinancialReadinessPage() {
  return (
    <>
      <TrackView events={['pilot_viewed', 'program_viewed']} eventProps={{ service: 'financial-readiness-pilot' }} />
      <JsonLd data={serviceJsonLd({ name: pilot.name, description, path: '/organizations/financial-readiness', audience: 'Organizations serving renters, homebuyers, young adults, students, workforce participants and families' })} />
      <OrgHero
        crumbs={[{ label: 'For Organizations', href: '/organizations' }, { label: 'Educational Programs', href: '/organizations/programs' }, { label: 'Financial Readiness Pilot', href: '/organizations/financial-readiness' }]}
        title={<>Prepare participants for the real costs of <span className="mark text-teal-night">maintaining a household.</span></>}
        lede={
          <>
            <p>The {pilot.name} is Billix’s flagship program, a practical introduction to the costs of running a household. It helps participants understand essential household expenses, read common bills, identify relevant affordability resources and develop informed financial habits.</p>
          </>
        }
        aside={
          <GlancePanel
            title="The pilot at a glance"
            rows={[
              ['Sessions', 'Two instructor-led sessions, 60 to 90 minutes each'],
              ['Participants', 'Up to 25'],
              ['Delivery', 'Live virtual, or in person where scheduling allows'],
              ['Assessment', 'Before and after, plus a feedback survey'],
              ['Reporting', 'A summary report for your organization'],
              ['Pricing', 'Itemized in a written proposal'],
            ]}
          />
        }
      >
        <CtaLink cta={{ label: 'Request pilot information', service: 'financial-readiness-pilot', request: 'information' }} />
        <CtaLink cta={{ label: 'Schedule a consultation', service: 'financial-readiness-pilot', request: 'consultation' }} variant="ghost" />
      </OrgHero>

      <section aria-labelledby="structure" className="py-16 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
          <H2 id="structure" lede="Everything a first engagement needs, from participant materials to the report your organization receives.">Pilot structure</H2>
          <CheckList items={pilot.structure} columns={2} className="text-[1.03rem]" />
        </div>
      </section>

      <section aria-labelledby="sessions" className="border-y border-line bg-paper py-16 sm:py-20">
        <div className="container-x">
          <H2 id="sessions">What the two sessions cover</H2>
          <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-14">
            {pilot.sessions.map((s) => (
              <article key={s.n} aria-labelledby={`session-${s.n}`} className="border-t-4 border-teal-deep pt-6">
                <h3 id={`session-${s.n}`} className="text-2xl font-extrabold text-teal-deep">Session {s.n}: {s.title}</h3>
                <CheckList items={s.topics} className="mt-5" />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="objectives" className="py-16 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <H2 id="objectives" lede="Participants should have opportunities to:">Learning objectives</H2>
            <CheckList items={pilot.objectives} className="mt-6 text-[1.03rem]" />
            <p className="mt-6 max-w-xl text-sm text-muted">These are the program’s learning objectives, not guaranteed results. What participants actually learned is measured by the assessments and shared in your summary report.</p>
          </div>
          <div>
            <h2 className="text-[clamp(1.4rem,2.6vw,1.9rem)] font-extrabold text-teal-deep">Who it serves</h2>
            <CheckList items={pilot.audiences} className="mt-6 text-[1.03rem]" />
          </div>
        </div>
      </section>

      <section aria-labelledby="receives" className="bg-mist py-16 sm:py-20">
        <div className="container-x">
          <H2 id="receives">What your organization receives</H2>
          <div className="mt-10"><TitledGrid items={pilot.receives} /></div>
        </div>
      </section>

      <section aria-labelledby="customize" className="py-16 sm:py-20">
        <div className="container-x">
          <H2 id="customize" lede="The pilot is a starting structure. We adapt it to your community before anything is delivered.">Customization</H2>
          <div className="mt-10"><TitledGrid items={pilot.customization} /></div>
        </div>
      </section>

      <section aria-labelledby="samples" className="border-y border-line bg-paper py-16 sm:py-20">
        <div className="container-x">
          <H2 id="samples" lede="Review the materials and reporting format before you commit.">Sample educational materials</H2>
          <ul className="mt-8 grid gap-x-10 gap-y-2 md:grid-cols-2">
            {samples.map((r) => (
              <li key={r.id} className="border-b border-line">
                <TrackedAnchor href={r.href} download event="resource_downloaded" eventProps={{ resource: r.id }} className="group flex gap-4 py-4">
                  <FileText className="mt-1 size-5 shrink-0 text-teal" aria-hidden />
                  <span>
                    <span className="block font-semibold text-teal-deep group-hover:underline">{r.title}</span>
                    <span className="block text-sm text-muted">PDF, {r.pages} {r.pages === 1 ? 'page' : 'pages'}{r.label ? ` · ${r.label}` : ''}</span>
                  </span>
                </TrackedAnchor>
              </li>
            ))}
          </ul>
          <p className="mt-6">
            <Link href="/organizations/resources" className="font-semibold text-teal-ink underline decoration-gold decoration-2 underline-offset-4 hover:decoration-4">View all institutional resources</Link>
          </p>
        </div>
      </section>

      <section aria-labelledby="start" className="py-16 sm:py-20">
        <div className="container-x">
          <H2 id="start">How to get started</H2>
          <div className="mt-10"><NumberedSteps steps={engagementSteps} /></div>
          <div className="mt-10 flex flex-wrap gap-3">
            <CtaLink cta={{ label: 'Request pilot information', service: 'financial-readiness-pilot', request: 'information' }} />
            <NavCta href="/organizations/resources" label="View sample educational materials" />
          </div>
        </div>
      </section>

      <InquiryBand
        title="Bring the readiness pilot to your community."
        body="Tell us who you serve and when you’d like to run it. We’ll adapt the pilot to your state and participants and send a written proposal."
        primary={{ label: 'Request pilot information', service: 'financial-readiness-pilot', request: 'information' }}
        secondary={{ label: 'Request a proposal', service: 'financial-readiness-pilot', request: 'proposal' }}
      />
    </>
  )
}
