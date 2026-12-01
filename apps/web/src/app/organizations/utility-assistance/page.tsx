import Link from 'next/link'
import { pageMetadata, serviceJsonLd } from '@/lib/seo'
import { capabilities, programChallenges, statusLabels, technologyPrinciples, type CapabilityStatus } from '@/content/organizations'
import { CheckList, CtaLink, H2, InquiryBand, JsonLd, NumberedSteps, OrgHero, StatusLabel, TitledGrid } from '@/components/organizations/org-ui'
import { TrackView } from '@/components/organizations/tracking'

const description = 'Technology for utility assistance and affordability programs, with an honest status for each capability and how a technology pilot would work.'

export const metadata = pageMetadata({
  title: 'Utility Assistance Technology for Affordability Programs',
  description,
  path: '/organizations/utility-assistance',
})

const pilotSteps = [
  { title: 'Discovery', body: 'Working sessions to map your intake, your programs and where the time goes.' },
  { title: 'Scope', body: 'Agree on one problem to solve, the data involved and the security and privacy requirements.' },
  { title: 'Pilot', body: 'Build and test only what the scope calls for, with one team and a defined period.' },
  { title: 'Measure', body: 'Track agreed measures, such as staff time per application or days from approval to a confirmed hold.' },
  { title: 'Decide', body: 'Review the results together and decide whether to continue, change course or stop.' },
]

const legend = (Object.keys(statusLabels) as CapabilityStatus[]).filter((s) => capabilities.some((c) => c.status === s))

export default function UtilityAssistancePage() {
  return (
    <>
      <TrackView events={['organization_page_view']} eventProps={{ service: 'utility-assistance' }} />
      <JsonLd data={serviceJsonLd({ name: 'Billix utility assistance solutions', description, path: '/organizations/utility-assistance', audience: 'Utility assistance programs, hardship funds, intake agencies and utilities' })} />
      <OrgHero
        crumbs={[{ label: 'For Organizations', href: '/organizations' }, { label: 'Utility Assistance Solutions', href: '/organizations/utility-assistance' }]}
        title={<>Technology designed to support <span className="mark text-teal-night">household affordability programs.</span></>}
        lede={
          <>
            <p>Billix is developing tools to help assistance programs reach households and collect complete applications, and has proposed tools that would follow approved help through to the utility account.</p>
            <p>This page shows exactly where each capability stands today. Assistance navigation content is live; application intake is in development; the remaining tools are proposed capabilities we’d scope with a pilot partner.</p>
          </>
        }
      >
        <CtaLink cta={{ label: 'Request a demonstration', service: 'utility-assistance', request: 'demonstration' }} />
        <CtaLink cta={{ label: 'Discuss a technology pilot', service: 'utility-assistance', request: 'consultation' }} variant="ghost" />
      </OrgHero>

      <section aria-labelledby="challenges" className="py-16 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
          <H2 id="challenges" lede="Common pressures on assistance programs include:">Challenges programs face</H2>
          <CheckList items={programChallenges} columns={2} className="self-end text-[1.03rem]" />
        </div>
      </section>

      <section aria-labelledby="capabilities" className="border-y border-line bg-paper py-16 sm:py-20">
        <div className="container-x">
          <H2 id="capabilities" lede="Every capability is labeled with its real status.">Solution areas and availability</H2>
          <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm" aria-label="Status key">
            {legend.map((s) => (
              <div key={s} className="flex items-center gap-2">
                <dt><StatusLabel status={s} /></dt>
                <dd className="text-muted">{statusLabels[s].meaning}</dd>
              </div>
            ))}
          </dl>
          <ul className="mt-8 divide-y divide-line border-y border-line">
            {capabilities.map((c) => (
              <li key={c.name} className="grid gap-3 py-7 md:grid-cols-[16rem_1fr] md:gap-10">
                <div>
                  <h3 className="text-lg font-extrabold text-teal-deep">{c.name}</h3>
                  <StatusLabel status={c.status} className="mt-2" />
                </div>
                <div>
                  <p className="text-ink">{c.body}</p>
                  {c.note && <p className="mt-2 text-sm text-muted">{c.note}</p>}
                  {c.link && (
                    <Link href={c.link.href} className="mt-3 inline-block font-semibold text-teal-ink underline decoration-gold decoration-2 underline-offset-4 hover:decoration-4">{c.link.label}</Link>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="demo" className="py-16 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <H2 id="demo">What a demonstration covers today</H2>
            <div className="mt-6 space-y-4 text-[1.03rem] text-ink">
              <p>A demonstration is a live video walkthrough of the assistance navigation content on this website and the design concepts for application intake, followed by a conversation about your program’s workflow.</p>
              <p>No Billix system processes real household applications or documents today. Please don’t send applicant information or documents when you request a demonstration.</p>
            </div>
          </div>
          <div className="rounded-[var(--radius-card)] border border-line bg-cream p-6 sm:p-8">
            <h2 className="text-xl font-extrabold text-teal-deep">What we don’t claim</h2>
            <p className="mt-3 text-ink">Billix makes no claims of security certification or regulatory compliance for these tools, has no existing integrations with state or utility systems, and doesn’t promise processing accuracy or cost savings. Security, privacy and data-handling requirements are defined with each pilot partner before any real data is used.</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="principles" className="bg-mist py-16 sm:py-20">
        <div className="container-x">
          <H2 id="principles">Deliberately narrow</H2>
          <div className="mt-10"><TitledGrid items={technologyPrinciples} /></div>
        </div>
      </section>

      <section aria-labelledby="pilot" className="py-16 sm:py-20">
        <div className="container-x">
          <H2 id="pilot" lede="We scope a technology pilot only after discovery confirms what can be built and verified.">How a technology pilot would work</H2>
          <div className="mt-10"><NumberedSteps steps={pilotSteps} /></div>
        </div>
      </section>

      <InquiryBand
        title="Talk with us about your program’s workflow."
        body="Tell us where intake, document collection or follow-up takes the most staff time. We’ll show you what exists today and whether a pilot makes sense."
        primary={{ label: 'Request a demonstration', service: 'utility-assistance', request: 'demonstration' }}
        secondary={{ label: 'Contact our team', service: 'utility-assistance', request: 'information' }}
      />
    </>
  )
}
