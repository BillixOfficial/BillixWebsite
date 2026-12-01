import { pageMetadata, serviceJsonLd } from '@/lib/seo'
import { deliveryModels, licenseComponents, resources, type Faq } from '@/content/organizations'
import { CtaLink, FaqList, H2, InquiryBand, JsonLd, OrgHero, TitledGrid } from '@/components/organizations/org-ui'
import { TrackedAnchor, TrackView } from '@/components/organizations/tracking'
import { buttonClass } from '@/components/ui/primitives'

const description = 'License Billix household financial literacy curriculum: facilitator guides, workbooks, sample bills, videos, slides and assessments for your programs.'

export const metadata = pageMetadata({
  title: 'Household Financial Literacy Curriculum Licensing',
  description,
  path: '/organizations/curriculum-licensing',
})

const why = [
  { title: 'Specialized material, ready to teach', body: 'Household bill and utility education takes research to build well. Licensing gives your staff lessons, examples and activities without starting from scratch.' },
  { title: 'Sourced and maintained', body: 'Lessons draw on Billix guides that cite primary sources and show when they were last reviewed. Updates are part of the license.' },
  { title: 'Consistent across sites and staff', body: 'Facilitator guides and slides help every instructor cover the same objectives the same way.' },
  { title: 'Adaptable to your program', body: 'Localized resources and adjustable lessons fit your state, participants and session length.' },
]

const faqs: Faq[] = [
  { q: 'Can we add our logo or adapt the lessons?', a: 'Co-branding and customization are possible. What can be changed, and by whom, is set in the license agreement.' },
  { q: 'Can we share the materials with partner organizations?', a: 'Redistribution is limited to what the written agreement allows.' },
  { q: 'How are updates handled?', a: 'Billix revises material when rates, programs or rules change. How and when updates are delivered during the license term is set in the agreement.' },
  { q: 'Is training included?', a: 'A facilitator orientation can be included so your staff are ready to teach. Ongoing support is defined in the agreement.' },
]

export default function CurriculumLicensingPage() {
  const lesson = resources.find((r) => r.id === 'sample-lesson')!
  return (
    <>
      <TrackView events={['program_viewed']} eventProps={{ service: 'curriculum-licensing' }} />
      <JsonLd data={serviceJsonLd({ name: 'Billix curriculum licensing', description, path: '/organizations/curriculum-licensing' })} />
      <OrgHero
        crumbs={[{ label: 'For Organizations', href: '/organizations' }, { label: 'Educational Programs', href: '/organizations/programs' }, { label: 'Curriculum Licensing', href: '/organizations/curriculum-licensing' }]}
        title={<>Bring practical household financial education into your <span className="mark text-teal-night">existing programs.</span></>}
        lede={<p>License Billix lessons and materials so your own staff can teach household bills, recurring expenses and assistance resources in the classes, counseling and cohorts you already run.</p>}
      >
        <CtaLink cta={{ label: 'Discuss licensing options', service: 'curriculum-licensing', request: 'consultation' }} />
        <TrackedAnchor href={lesson.href} download event="resource_downloaded" eventProps={{ resource: lesson.id }} className={buttonClass('ghost', 'lg')}>
          Download a sample lesson (PDF)
        </TrackedAnchor>
      </OrgHero>

      <section aria-labelledby="why" className="py-16 sm:py-20">
        <div className="container-x">
          <H2 id="why">Why license instead of building it yourself</H2>
          <div className="mt-10"><TitledGrid items={why} columns={2} /></div>
        </div>
      </section>

      <section aria-labelledby="components" className="border-y border-line bg-paper py-16 sm:py-20">
        <div className="container-x">
          <H2 id="components" lede="A license can include any combination of these components. Each one is prepared for your organization once the license is agreed, adapted to your state and your participants.">What a license can include</H2>
          <div className="mt-10"><TitledGrid items={licenseComponents} /></div>
        </div>
      </section>

      <section aria-labelledby="delivery" className="py-16 sm:py-20">
        <div className="container-x">
          <H2 id="delivery">Delivery approaches</H2>
          <div className="mt-10"><TitledGrid items={deliveryModels} columns={2} /></div>
        </div>
      </section>

      <section aria-labelledby="terms" className="bg-mist py-14">
        <div className="container-x">
          <div className="max-w-3xl border-l-4 border-gold pl-6">
            <h2 id="terms" className="text-xl font-extrabold text-teal-deep">License terms</h2>
            <p className="mt-2 text-ink">Licensing terms, customization, permitted use and support are determined in each written agreement. Exact deliverables depend on the engagement.</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="faq" className="py-16 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
          <H2 id="faq">Licensing questions</H2>
          <FaqList faqs={faqs} />
        </div>
      </section>

      <InquiryBand
        title="Talk with us about licensing."
        body="Tell us about your program, your instructors and your participants. We’ll outline the components that fit and send a written proposal."
        primary={{ label: 'Discuss licensing options', service: 'curriculum-licensing', request: 'consultation' }}
        secondary={{ label: 'Request sample materials', service: 'curriculum-licensing', request: 'materials' }}
      />
    </>
  )
}
