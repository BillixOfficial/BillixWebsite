import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { pageMetadata, serviceJsonLd } from '@/lib/seo'
import { educationInventory } from '@/lib/inventory'
import { engagementSteps, featuredOfferings, householdChallenges, organizationFaqs, segments, valueForOrganizations } from '@/content/organizations'
import { CheckList, CtaLink, FaqList, GlancePanel, H2, InquiryBand, JsonLd, NavCta, NumberedSteps, OfferingRows, OrgHero, TitledGrid } from '@/components/organizations/org-ui'
import { TrackView } from '@/components/organizations/tracking'

export const metadata = pageMetadata({
  title: 'Household Financial Education Programs for Organizations',
  description: 'Household financial education programs for banks, credit unions, nonprofits, housing, workforce, government and education organizations.',
  path: '/organizations',
  socialTitle: 'Billix for Organizations: practical household financial education',
})

export default function OrganizationsPage() {
  const inv = educationInventory()
  const assets = [
    { n: inv.categories, label: 'household bill categories explained', href: '/categories' },
    { n: inv.stateGuides, label: 'state and D.C. utility-bill guides', href: '/states' },
    { n: inv.glossaryTerms, label: 'billing terms in the glossary', href: '/glossary' },
    { n: inv.publishedVideos, label: 'explainer videos published', href: '/videos' },
  ].filter((a) => a.n > 0)
  return (
    <>
      <TrackView events={['organization_page_view']} />
      <JsonLd data={serviceJsonLd({ name: 'Household financial education programs for organizations', description: 'Workshops, a financial readiness program, curriculum licensing, sponsored programs and staff training on household bills and utility affordability.', path: '/organizations' })} />
      <OrgHero
        crumbs={[{ label: 'For Organizations', href: '/organizations' }]}
        title={<>Practical household financial education for the <span className="mark text-teal-night">communities you serve.</span></>}
        lede={
          <>
            <p>Billix helps organizations deliver specialized education on household bills, essential living expenses, utility affordability and financial readiness.</p>
            <p>Our programs are designed to complement your existing financial education and community support initiatives.</p>
          </>
        }
        aside={
          <GlancePanel
            title="Working with Billix"
            rows={[
              ['Programs', 'Workshops, a two-session readiness pilot, licensed curriculum, sponsored programs and staff training'],
              ['Delivery', 'Live virtual sessions, or in person where scheduling allows'],
              ['Customization', 'Your state, utilities, participants and schedule'],
              ['Reporting', 'Participant assessments and aggregate summary reports'],
              ['Pricing', 'Itemized in a written proposal'],
            ]}
          />
        }
      >
        <CtaLink cta={{ label: 'Request a consultation', request: 'consultation' }} />
        <NavCta href="/organizations/programs" label="Explore educational programs" />
      </OrgHero>

      <section aria-labelledby="problems" className="py-16 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <H2 id="problems" lede="Many households manage a dozen or more recurring bills with little guidance on how they work. People commonly struggle with:">
            The everyday costs that financial education often skips
          </H2>
          <CheckList items={householdChallenges} className="self-end text-[1.05rem] lg:pb-2" />
        </div>
      </section>

      <section aria-labelledby="value" className="border-y border-line bg-paper py-16 sm:py-20">
        <div className="container-x">
          <H2 id="value">How Billix helps your organization</H2>
          <div className="mt-10"><TitledGrid items={valueForOrganizations} /></div>
        </div>
      </section>

      <section aria-labelledby="solutions" className="py-16 sm:py-20">
        <div className="container-x">
          <H2 id="solutions" lede="Five ways to work with Billix. Each can be adapted to your participants, location and schedule.">Featured solutions</H2>
          <div className="mt-10"><OfferingRows items={featuredOfferings} /></div>
        </div>
      </section>

      <section id="who-we-serve" aria-labelledby="serve" className="bg-mist py-16 sm:py-20">
        <div className="container-x">
          <H2 id="serve">Organizations we serve</H2>
          <ul className="mt-10 grid gap-x-10 gap-y-2 md:grid-cols-2">
            {segments.map((s) => (
              <li key={s.slug} className="border-b border-line">
                <Link href={`/organizations/${s.slug}`} className="group flex items-start justify-between gap-6 py-5">
                  <span>
                    <span className="block font-display text-xl font-bold text-teal-deep group-hover:underline group-hover:decoration-gold group-hover:decoration-[3px] group-hover:underline-offset-4">{s.name}</span>
                    <span className="mt-1 block text-[0.96rem] text-muted">{s.audiences.slice(0, 4).join(', ')}</span>
                  </span>
                  <ArrowRight className="mt-1.5 size-5 shrink-0 text-teal transition-transform group-hover:translate-x-1" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="process" className="py-16 sm:py-20">
        <div className="container-x">
          <H2 id="process" lede="A clear path from a first conversation to a delivered program.">How we work with organizations</H2>
          <div className="mt-10"><NumberedSteps steps={engagementSteps} /></div>
        </div>
      </section>

      <section aria-labelledby="foundation" className="border-y border-line bg-paper py-16 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center lg:gap-16">
          <H2 id="foundation" lede="Programs draw on the free education Billix already publishes. Every guide cites its sources and shows when it was last reviewed, so your team can check the material before your participants see it.">
            Built on published, sourced education
          </H2>
          <ul className="grid grid-cols-2 gap-x-8 gap-y-8">
            {assets.map((a) => (
              <li key={a.label} className="border-t-2 border-teal-deep/80 pt-4">
                <Link href={a.href} className="group block">
                  <span className="block font-display text-5xl font-extrabold tracking-tight text-teal-deep">{a.n}</span>
                  <span className="mt-1 block text-[0.98rem] text-teal-ink underline decoration-gold decoration-2 underline-offset-4 group-hover:decoration-4">{a.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="faq" aria-labelledby="faq-h" className="py-16 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
          <div>
            <H2 id="faq-h">Questions organizations ask</H2>
            <p className="mt-4 text-muted">
              Want to review materials first? See our <Link href="/organizations/resources" className="font-semibold text-teal-ink underline">institutional resources</Link>.
            </p>
          </div>
          <FaqList faqs={organizationFaqs} />
        </div>
      </section>

      <InquiryBand
        title="Help your community build greater household financial confidence."
        body="Tell us about the people you serve. We’ll recommend a program, adapt it to your community and send a written proposal."
        primary={{ label: 'Request a consultation', request: 'consultation' }}
        secondary={{ label: 'Request a proposal', request: 'proposal' }}
      />
    </>
  )
}
