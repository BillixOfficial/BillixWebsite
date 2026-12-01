import Link from 'next/link'
import { site } from '@/config/site'
import { pageMetadata } from '@/lib/seo'
import { educationInventory } from '@/lib/inventory'
import { company, featuredOfferings } from '@/content/organizations'
import { AliceFace } from '@/components/brand/alice'
import { CtaLink, GlancePanel, H2, InquiryBand, OrgHero } from '@/components/organizations/org-ui'

export const metadata = pageMetadata({
  title: 'About Us: Company and Mission',
  description: 'Billix LLC is a founder-led household financial education and utility affordability company in Michigan, serving households and organizations.',
  path: '/about',
})

const notThis = ['A bank or lender', 'A financial adviser or debt settlement company', 'A utility or an insurance company', 'A government assistance agency']

export default function AboutPage() {
  const inv = educationInventory()
  return (
    <>
      <OrgHero
        crumbs={[{ label: 'About Billix', href: '/about' }]}
        title={<>Making household expenses easier to understand, manage and <span className="mark text-teal-night">afford.</span></>}
        lede={<p>{company.positioning}</p>}
        aside={
          <GlancePanel
            title="Billix at a glance"
            rows={[
              ['Company', company.legalName],
              ['Founded', company.founded],
              ['Based in', company.location],
              ['Ownership', 'Privately owned and founder-led'],
              ['Contact', <a key="e" href={`mailto:${site.email}`} className="text-teal-ink underline">{site.email}</a>],
            ]}
          />
        }
      />

      <section aria-labelledby="why" className="py-16 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
          <H2 id="why">Why Billix exists</H2>
          <div className="space-y-4 text-[1.06rem] leading-relaxed text-ink">
            <p>Many households pay a dozen or more recurring bills, and very few come with a clear explanation. Electric bills split supply from delivery. Water bills add sewer and stormwater charges. Rent leaves out utilities, deposits and internet. It adds up to real money that is hard to understand and hard to plan for.</p>
            <p>Traditional financial education often covers budgeting, credit and saving, with little time for the bills that arrive every month. Billix was established in {company.founded} to close that gap, for households directly and through the organizations that serve them.</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="mission" className="border-y border-line bg-paper py-16 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
          <H2 id="mission">Our mission</H2>
          <div className="space-y-4 text-[1.06rem] leading-relaxed text-ink">
            <p>{company.positioning}</p>
            <p>For organizations, that means helping them deliver practical household financial education, improve access to affordability resources and support stronger household financial outcomes.</p>
            <p><Link href="/mission" className="font-semibold text-teal-ink underline">Read our mission and principles</Link></p>
          </div>
        </div>
      </section>

      <section aria-labelledby="approach" className="py-16 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
          <H2 id="approach">Our approach</H2>
          <div className="space-y-4 text-[1.06rem] leading-relaxed text-ink">
            <p>We teach through real-life situations: a first utility bill, a bill that suddenly doubles, a move to a new apartment, a call to ask for a payment arrangement. Explanations are in plain language, built around sample bills and practical exercises.</p>
            <p>Our public guides cite primary sources such as federal agencies and utility regulators, show when they were last reviewed and are corrected when we get something wrong. Read our <Link href="/editorial-standards" className="font-semibold text-teal-ink underline">editorial standards</Link>.</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="areas" className="bg-mist py-16 sm:py-20">
        <div className="container-x">
          <H2 id="areas" lede="Three connected areas, one company.">Education and technology</H2>
          <div className="mt-10 grid gap-10 lg:grid-cols-3">
            <div className="border-t-2 border-teal-deep/80 pt-4">
              <h3 className="text-xl font-extrabold text-teal-deep">Billix Education</h3>
              <p className="mt-2 text-muted">Workshops, the Household Financial Readiness Pilot, curriculum licensing, sponsored community programs and staff training for organizations.</p>
              <Link href="/organizations/programs" className="mt-3 inline-block font-semibold text-teal-ink underline decoration-gold decoration-2 underline-offset-4">Educational programs</Link>
            </div>
            <div className="border-t-2 border-teal-deep/80 pt-4">
              <h3 className="text-xl font-extrabold text-teal-deep">Billix Solutions</h3>
              <p className="mt-2 text-muted">Technology for household affordability programs. Assistance navigation content is available today; application intake is in development; other tools are proposed.</p>
              <Link href="/organizations/utility-assistance" className="mt-3 inline-block font-semibold text-teal-ink underline decoration-gold decoration-2 underline-offset-4">Utility assistance solutions</Link>
            </div>
            <div className="border-t-2 border-teal-deep/80 pt-4">
              <h3 className="text-xl font-extrabold text-teal-deep">Free public resources</h3>
              <p className="mt-2 text-muted">Guides to {inv.categories} bill categories, utility-bill guides for every state and D.C., {inv.glossaryTerms} glossary terms{inv.publishedVideos > 0 ? ', calculators and videos with Alice, our illustrated explainer' : ' and calculators'}.</p>
              <Link href="/learn" className="mt-3 inline-block font-semibold text-teal-ink underline decoration-gold decoration-2 underline-offset-4">Explore free resources</Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="team" className="py-16 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
          <H2 id="team">Who we are</H2>
          <div className="space-y-4 text-[1.06rem] leading-relaxed text-ink">
            <p>Billix LLC is {company.description}. We keep the attention on the work: the guides, the programs and the tools.</p>
            <p>Questions about Billix, a program or a partnership go to our team at <a href={`mailto:${site.email}`} className="font-semibold text-teal-ink underline">{site.email}</a>. We reply {company.responseTime}.</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="work" className="border-y border-line bg-paper py-16 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
          <div>
            <H2 id="work">How organizations can work with us</H2>
            <div className="mt-8"><CtaLink cta={{ label: 'Contact our team', request: 'consultation' }} /></div>
          </div>
          <ul className="divide-y divide-line border-y border-line">
            {featuredOfferings.map((o) => (
              <li key={o.id} className="py-4">
                <Link href={o.href} className="font-display text-lg font-bold text-teal-deep hover:underline">{o.name}</Link>
                <p className="mt-1 text-[0.96rem] text-muted">{o.summary}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="not" className="py-16 sm:py-20">
        <div className="container-x grid items-center gap-10 lg:grid-cols-[auto_1fr_1fr] lg:gap-14">
          <AliceFace mood="explaining" size={180} className="mx-auto hidden sm:grid" />
          <div>
            <H2 id="not">What Billix is not</H2>
            <p className="mt-4 text-muted">Billix provides education and technology. We don’t sell financial products, provide individual financial advice or guarantee savings.</p>
          </div>
          <ul className="list-disc space-y-2 pl-5 text-[1.03rem] text-ink marker:text-teal">
            {notThis.map((x) => <li key={x}>Not {x.charAt(0).toLowerCase() + x.slice(1)}</li>)}
          </ul>
        </div>
      </section>

      <InquiryBand
        title="Help your community build greater household financial confidence."
        body="Tell us about the people you serve, and we’ll recommend a program."
        primary={{ label: 'Contact our team', request: 'consultation' }}
        secondary={{ label: 'Request a proposal', request: 'proposal' }}
      />
    </>
  )
}
