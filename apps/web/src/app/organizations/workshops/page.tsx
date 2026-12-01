import { features } from '@/config/site'
import Link from 'next/link'
import { pageMetadata, serviceJsonLd } from '@/lib/seo'
import { engagementSteps, workshopFormat, workshopTopics } from '@/content/organizations'
import { CheckList, CtaLink, GlancePanel, H2, InquiryBand, JsonLd, NavCta, NumberedSteps, OrgHero, TitledGrid } from '@/components/organizations/org-ui'
import { TrackView } from '@/components/organizations/tracking'

const description = 'Community workshops on household bills: electric, water and sewer, internet and phone, first apartments, winter utility costs and assistance. 60 to 90 minutes.'

export const metadata = pageMetadata({
  title: 'Community Financial Education Workshops on Household Bills',
  description,
  path: '/organizations/workshops',
})

const objectives = [
  'Read the bills households receive most often',
  'Understand why bills change from month to month',
  'Plan for recurring costs and due dates',
  'Know where to find assistance and payment options',
  'Prepare questions and requests for service providers',
]

const participants = ['First-time renters and homebuyers', 'Families and caregivers', 'Students and young adults', 'Job seekers and workforce program participants', 'Older adults on fixed incomes', 'Community members at public events']

const customization = ['Your state’s utilities, assistance programs and protections', 'Examples matched to your participants', 'Session length and timing', 'Combining topics into one session or a short series', 'English materials, with Spanish versions on request']

export default function WorkshopsPage() {
  return (
    <>
      <TrackView events={['program_viewed']} eventProps={{ service: 'workshops' }} />
      <JsonLd data={serviceJsonLd({ name: 'Billix Community Workshops', description, path: '/organizations/workshops' })} />
      <OrgHero
        crumbs={[{ label: 'For Organizations', href: '/organizations' }, { label: 'Educational Programs', href: '/organizations/programs' }, { label: 'Community Workshops', href: '/organizations/workshops' }]}
        title={<>Community workshops on the bills <span className="mark text-teal-night">every household pays.</span></>}
        lede={<p>Practical sessions that help people read their bills, plan for recurring costs and find help when a bill is hard to pay. Each workshop draws on education Billix already publishes, adapted to your community.</p>}
        aside={
          <GlancePanel
            title="Workshop format"
            rows={[
              ['Length', '60 to 90 minutes'],
              ['Delivery', 'Live virtual, or in person where scheduling allows'],
              ['Materials', 'Digital handout and worksheet'],
              ['Feedback', 'Participant feedback form and summary'],
              ['Pricing', 'Itemized in a written proposal'],
            ]}
          />
        }
      >
        <CtaLink cta={{ label: 'Request a workshop', service: 'workshops', request: 'proposal' }} />
        <NavCta href="/organizations/programs" label="Compare all programs" />
      </OrgHero>

      <section aria-labelledby="objectives" className="py-16 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <H2 id="objectives" lede="Each workshop is designed to give participants opportunities to:">Workshop objectives</H2>
            <CheckList items={objectives} className="mt-6 text-[1.03rem]" />
            <p className="mt-6 text-sm text-muted">These are learning objectives, not guaranteed results.</p>
          </div>
          <div>
            <h2 className="text-[clamp(1.4rem,2.6vw,1.9rem)] font-extrabold text-teal-deep">Who attends</h2>
            <CheckList items={participants} className="mt-6 text-[1.03rem]" />
          </div>
        </div>
      </section>

      <section aria-labelledby="topics" className="border-y border-line bg-paper py-16 sm:py-20">
        <div className="container-x">
          <H2 id="topics" lede="Each topic is built from published Billix material you can review today.">Workshop topics</H2>
          <ul className="mt-10 divide-y divide-line border-y border-line">
            {workshopTopics.map((t) => (
              <li key={t.title} className="grid gap-3 py-7 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
                <div>
                  <h3 className="text-xl font-extrabold text-teal-deep">{t.title}</h3>
                  <p className="mt-2 text-muted">{t.summary}</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-teal-deep">Built from</p>
                  <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-[0.95rem]">
                    {t.builtFrom.filter((b) => features.videos || !b.href.startsWith('/videos')).map((b) => (
                      <li key={b.href}>
                        <Link href={b.href} className="text-teal-ink underline decoration-gold decoration-2 underline-offset-4 hover:decoration-4">{b.label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="format" className="py-16 sm:py-20">
        <div className="container-x">
          <H2 id="format">Delivery and materials</H2>
          <div className="mt-10"><TitledGrid items={workshopFormat} /></div>
        </div>
      </section>

      <section aria-labelledby="custom" className="bg-mist py-16 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
          <H2 id="custom" lede="Workshops are adapted before delivery, so examples and resources match your community.">Customization options</H2>
          <CheckList items={customization} className="text-[1.03rem]" />
        </div>
      </section>

      <section aria-labelledby="process" className="py-16 sm:py-20">
        <div className="container-x">
          <H2 id="process">How to request a workshop</H2>
          <div className="mt-10"><NumberedSteps steps={engagementSteps} /></div>
        </div>
      </section>

      <InquiryBand
        title="Plan a workshop for your community."
        body="Tell us the topic, audience and timing you have in mind. We’ll reply within two business days."
        primary={{ label: 'Request a workshop', service: 'workshops', request: 'proposal' }}
        secondary={{ label: 'Ask a question', service: 'workshops', request: 'information' }}
      />
    </>
  )
}
