import Link from 'next/link'
import { pageMetadata, serviceJsonLd } from '@/lib/seo'
import { sponsorDeliverables, sponsorSteps, sponsorTypes, type Faq } from '@/content/organizations'
import { CheckList, CtaLink, FaqList, H2, InquiryBand, JsonLd, NavCta, NumberedSteps, OrgHero } from '@/components/organizations/org-ui'
import { TrackView } from '@/components/organizations/tracking'

const description = 'Banks, credit unions, utilities, foundations and companies can fund household financial education that Billix delivers with community partners.'

export const metadata = pageMetadata({
  title: 'Sponsored Community Financial Education Programs',
  description,
  path: '/organizations/sponsored-programs',
})

const faqs: Faq[] = [
  { q: 'Do we need to bring a community partner?', a: 'No. Billix can work with a partner you already support, or help you identify organizations in your area whose participants would benefit. The partner’s role and the program’s scope are agreed in writing.' },
  { q: 'What reporting does a sponsor receive?', a: 'The agreed reporting usually covers what was delivered, when and where, how many people took part, and aggregate assessment and feedback results. Reports never include participants’ personal information.' },
  { q: 'Will participants be marketed to?', a: 'No. Sponsored programs are educational. Billix doesn’t promote the sponsor’s products to participants, and sponsor acknowledgment is limited to what the agreement allows.' },
  { q: 'Does a sponsorship qualify for CRA consideration or any tax benefit?', a: 'Billix can’t determine that. Regulatory, tax and funding treatment depends on your institution, your regulator and how the program is structured. Please evaluate it independently with your own advisers.' },
]

export default function SponsoredProgramsPage() {
  return (
    <>
      <TrackView events={['program_viewed']} eventProps={{ service: 'sponsored-programs' }} />
      <JsonLd data={serviceJsonLd({ name: 'Billix sponsored community programs', description, path: '/organizations/sponsored-programs' })} />
      <OrgHero
        crumbs={[{ label: 'For Organizations', href: '/organizations' }, { label: 'Educational Programs', href: '/organizations/programs' }, { label: 'Sponsored Programs', href: '/organizations/sponsored-programs' }]}
        title={<>Invest in practical financial education for <span className="mark text-teal-night">your community.</span></>}
        lede={<p>Fund household financial education that reaches people where they already get help: through nonprofits, schools, housing providers and workforce programs. Billix develops and delivers the program; your organization receives clear reporting on what it supported.</p>}
      >
        <CtaLink cta={{ label: 'Discuss a sponsored program', service: 'sponsored-programs', request: 'consultation' }} />
        <NavCta href="/organizations/financial-institutions" label="For banks and credit unions" />
      </OrgHero>

      <section aria-labelledby="how" className="py-16 sm:py-20">
        <div className="container-x">
          <H2 id="how" lede="A sponsored program brings together three organizations, each doing what it does best.">How a sponsored program works</H2>
          <div className="mt-10"><NumberedSteps steps={sponsorSteps} /></div>
        </div>
      </section>

      <section aria-labelledby="who" className="border-y border-line bg-paper py-16 sm:py-20">
        <div className="container-x grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <H2 id="who">Who sponsors</H2>
            <CheckList items={sponsorTypes} className="mt-6 text-[1.03rem]" />
          </div>
          <div>
            <h2 className="text-[clamp(1.4rem,2.6vw,1.9rem)] font-extrabold text-teal-deep">Potential deliverables</h2>
            <CheckList items={sponsorDeliverables} className="mt-6 text-[1.03rem]" />
          </div>
        </div>
      </section>

      <section aria-labelledby="partners" className="py-16 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
          <H2 id="partners">Working with your existing community partners</H2>
          <div className="space-y-4 text-[1.05rem] text-ink">
            <p>Many sponsors already support local nonprofits, schools or housing organizations. Billix can deliver a program through those relationships, so participants learn in a setting they already trust.</p>
            <p>Programs can be a single <Link href="/organizations/workshops" className="font-semibold text-teal-ink underline">workshop</Link>, the two-session <Link href="/organizations/financial-readiness" className="font-semibold text-teal-ink underline">Household Financial Readiness Pilot</Link>, or a series over a season. Your employees can co-present after a facilitator orientation if you’d like them involved.</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="note" className="bg-mist py-14">
        <div className="container-x">
          <div className="max-w-3xl border-l-4 border-gold pl-6">
            <h2 id="note" className="text-xl font-extrabold text-teal-deep">Regulatory and funding treatment</h2>
            <p className="mt-2 text-ink">Billix doesn’t guarantee that a sponsorship qualifies for Community Reinvestment Act consideration, any particular tax treatment or any other regulatory or funding benefit. Sponsors should independently evaluate the requirements that apply to them. Billix provides documentation of the services delivered to support that review.</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="faq" className="py-16 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
          <H2 id="faq">Sponsorship questions</H2>
          <FaqList faqs={faqs} />
        </div>
      </section>

      <InquiryBand
        title="Start a conversation about sponsorship."
        body="Tell us about your community goals and any partners you already support. We’ll propose a program and the reporting you’ll receive."
        primary={{ label: 'Discuss a sponsored program', service: 'sponsored-programs', request: 'consultation' }}
        secondary={{ label: 'Request a proposal', service: 'sponsored-programs', request: 'proposal' }}
      />
    </>
  )
}
