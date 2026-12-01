import { features } from '@/config/site'
import Link from 'next/link'
import { Download } from 'lucide-react'
import { pageMetadata } from '@/lib/seo'
import { methodology, realLifeSituations, resources } from '@/content/organizations'
import { CheckList, CtaLink, H2, InquiryBand, OrgHero, StepList } from '@/components/organizations/org-ui'
import { TrackedAnchor, TrackView } from '@/components/organizations/tracking'

export const metadata = pageMetadata({
  title: 'Institutional Resources: Capability Statement and Sample Materials',
  description: 'Download the Billix capability statement, pilot overview, a sample lesson, an expense worksheet and a sample outcomes report for your review.',
  path: '/organizations/resources',
})

const publicEducation = [
  { label: 'Household bill guides', href: '/categories', body: '12 categories, from electricity to government fees.' },
  { label: 'State utility-bill guides', href: '/states', body: 'Every state and D.C., with assistance resources.' },
  { label: 'Billing glossary', href: '/glossary', body: 'Plain definitions of the terms on real bills.' },
  ...(features.videos ? [{ label: 'Explainer videos', href: '/videos', body: 'Short videos that explain common bills and charges.' }] : []),
  { label: 'Calculators', href: '/tools', body: 'Electricity cost and plan comparison tools.' },
  { label: 'Editorial standards', href: '/editorial-standards', body: 'How we source, date and correct our content.' },
]

export default function ResourcesPage() {
  return (
    <>
      <TrackView events={['organization_page_view']} />
      <OrgHero
        crumbs={[{ label: 'For Organizations', href: '/organizations' }, { label: 'Institutional Resources', href: '/organizations/resources' }]}
        title={<>Materials to help your team <span className="mark text-teal-night">evaluate Billix.</span></>}
        lede={<p>Share these with colleagues, a review committee or your board. They describe what Billix offers, show what participants receive and set out how results are reported.</p>}
      >
        <CtaLink cta={{ label: 'Request sample materials', request: 'materials' }} />
      </OrgHero>

      <section aria-labelledby="downloads" className="py-16 sm:py-20">
        <div className="container-x">
          <H2 id="downloads" lede="All documents are PDFs, free to download and share within your organization.">Downloads</H2>
          <ul className="mt-10 divide-y divide-line border-y border-line">
            {resources.map((r) => (
              <li key={r.id} className="grid gap-4 py-7 md:grid-cols-[1fr_auto] md:items-center md:gap-10">
                <div>
                  <h3 className="text-xl font-extrabold text-teal-deep">{r.title}</h3>
                  {r.label && <p className="mt-1 text-sm font-semibold text-danger">{r.label}</p>}
                  <p className="mt-2 max-w-3xl text-muted">{r.description}</p>
                  <p className="mt-2 text-sm text-muted">PDF, {r.pages} {r.pages === 1 ? 'page' : 'pages'}</p>
                </div>
                <TrackedAnchor
                  href={r.href}
                  download
                  event="resource_downloaded"
                  eventProps={{ resource: r.id }}
                  className="inline-flex items-center gap-2 self-start rounded-full bg-teal-deep px-5 py-3 font-semibold text-cream transition hover:bg-teal-night md:self-center"
                >
                  <Download className="size-4" aria-hidden />
                  Download<span className="sr-only"> {r.title} (PDF)</span>
                </TrackedAnchor>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="methodology" aria-labelledby="method" className="border-y border-line bg-paper py-16 sm:py-20">
        <div className="container-x">
          <H2 id="method" lede="How every Billix lesson is designed, from participant needs to a plan participants can act on.">Program methodology</H2>
          <div className="mt-10"><StepList steps={methodology} /></div>
          <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_2fr]">
            <h3 className="text-xl font-extrabold text-teal-deep">Real-life situations lessons address</h3>
            <CheckList items={realLifeSituations} columns={2} />
          </div>
          <div className="mt-12 max-w-3xl border-l-4 border-gold pl-6">
            <h3 className="text-lg font-extrabold text-teal-deep">Objectives and results are reported separately</h3>
            <p className="mt-2 text-ink">Program pages list learning objectives: what a lesson is designed to teach. Results come only from a program’s own assessments and feedback, reported with their limitations. The methodology describes how lessons are built and has not been evaluated in a formal study.</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="public" className="py-16 sm:py-20">
        <div className="container-x">
          <H2 id="public" lede="Programs draw on the free education Billix publishes. Your team can review any of it today.">Public education behind our programs</H2>
          <ul className="mt-10 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {publicEducation.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="font-semibold text-teal-ink underline decoration-gold decoration-2 underline-offset-4 hover:decoration-4">{l.label}</Link>
                <p className="mt-1 text-[0.95rem] text-muted">{l.body}</p>
              </li>
            ))}
          </ul>
          <p className="mt-10 text-muted">
            Have a question these don’t answer? Read the <Link href="/organizations#faq" className="font-semibold text-teal-ink underline">frequently asked questions</Link>.
          </p>
        </div>
      </section>

      <InquiryBand
        title="Need something specific for your review?"
        body="We can send materials for a particular topic, audience or state. Tell us what your team needs."
        primary={{ label: 'Request sample materials', request: 'materials' }}
        secondary={{ label: 'Request a proposal', request: 'proposal' }}
      />
    </>
  )
}
