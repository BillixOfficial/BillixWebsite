import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { pageMetadata, serviceJsonLd } from '@/lib/seo'
import { getOffering, getSegment, segments } from '@/content/organizations'
import { CheckList, CtaLink, FaqList, GlancePanel, H2, InquiryBand, JsonLd, OrgHero, RelatedLinks } from '@/components/organizations/org-ui'
import { TrackView } from '@/components/organizations/tracking'

/** Industry pages: banks and credit unions, housing, workforce, nonprofits, government and utilities, education. */
export function generateStaticParams() {
  return segments.map((s) => ({ segment: s.slug }))
}

export async function generateMetadata({ params }: PageProps<'/organizations/[segment]'>): Promise<Metadata> {
  const { segment } = await params
  const s = getSegment(segment)
  return s ? pageMetadata({ title: s.metaTitle, description: s.description, path: `/organizations/${s.slug}` }) : {}
}

export default async function SegmentPage({ params }: PageProps<'/organizations/[segment]'>) {
  const { segment } = await params
  const s = getSegment(segment)
  if (!s) notFound()
  const path = `/organizations/${s.slug}`
  const services = s.services.map(getOffering)
  return (
    <>
      <TrackView events={['organization_page_view']} eventProps={{ segment: s.slug }} />
      <JsonLd data={serviceJsonLd({ name: `Household financial education for ${s.name.toLowerCase()}`, description: s.description, path, audience: s.audiences.join(', ') })} />
      <OrgHero
        crumbs={[{ label: 'For Organizations', href: '/organizations' }, { label: s.name, href: path }]}
        title={s.headline}
        lede={<p>{s.lede}</p>}
        aside={<GlancePanel title="Who this is for" rows={[['Organizations', s.audiences.join(', ')], ['Programs', services.map((o) => o.name).join(', ')], ['Pricing', 'Itemized in a written proposal']]} />}
      >
        <CtaLink cta={s.cta} />
        {s.secondary && <CtaLink cta={s.secondary} variant="ghost" />}
      </OrgHero>

      <section aria-labelledby="challenges" className="py-16 sm:py-20">
        <div className="container-x grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <H2 id="challenges">Challenges we hear about</H2>
            <CheckList items={s.challenges} className="mt-6 text-[1.03rem]" />
          </div>
          <div>
            <h2 className="text-[clamp(1.75rem,3.4vw,2.5rem)] font-extrabold leading-[1.06] text-teal-deep">How Billix may help</h2>
            <CheckList items={s.help} className="mt-6 text-[1.03rem]" />
          </div>
        </div>
      </section>

      <section aria-labelledby="services" className="border-y border-line bg-paper py-16 sm:py-20">
        <div className="container-x">
          <H2 id="services">Relevant programs and services</H2>
          <ul className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
            {services.map((o) => (
              <li key={o.id} className="border-t-2 border-teal-deep/80 pt-4">
                <h3 className="text-xl font-extrabold text-teal-deep">
                  <Link href={o.href} className="hover:underline hover:decoration-gold hover:decoration-[3px] hover:underline-offset-4">{o.name}</Link>
                </h3>
                <p className="mt-2 text-muted">{o.summary}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="example" className="py-16 sm:py-20">
        <div className="container-x grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <H2 id="example" lede="One way a program could run. Every engagement is adapted to your organization.">{s.example.title}</H2>
            <ol className="mt-8 space-y-4">
              {s.example.steps.map((step, i) => (
                <li key={step} className="flex gap-4">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-teal-deep font-mono text-sm font-bold text-cream" aria-hidden>{i + 1}</span>
                  <p className="pt-0.5 text-ink">{step}</p>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="text-[clamp(1.75rem,3.4vw,2.5rem)] font-extrabold leading-[1.06] text-teal-deep">Intended outcomes</h2>
            <p className="mt-4 text-lg text-muted">Participants should have opportunities to:</p>
            <CheckList items={s.objectives} className="mt-6 text-[1.03rem]" />
            <p className="mt-6 text-sm text-muted">These are learning objectives, not guaranteed results. Programs that include assessments report what participants actually learned.</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="faq" className="bg-mist py-16 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
          <H2 id="faq">Common questions</H2>
          <FaqList faqs={s.faqs} />
        </div>
      </section>

      <section className="py-14">
        <div className="container-x">
          <RelatedLinks
            title="Other organizations we serve"
            links={segments.filter((x) => x.slug !== s.slug).map((x) => ({ label: x.name, href: `/organizations/${x.slug}` }))}
          />
        </div>
      </section>

      <InquiryBand
        title="Let’s talk about the people you serve."
        body="Tell us about your participants and goals. We’ll reply within two business days and recommend a program."
        primary={s.cta}
        secondary={s.secondary}
      />
    </>
  )
}
