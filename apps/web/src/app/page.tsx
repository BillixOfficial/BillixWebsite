import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Bell, Calculator, MessageCircle, Play, ScanLine } from 'lucide-react'
import { getCategories, getVideos } from '@/lib/content'
import { toPlainText } from '@/lib/inline'
import { categoryMeta } from '@/content/category-index'
import { audiencesServed, differentiators, engagementSteps, featuredOfferings, pilot } from '@/content/organizations'
import { appStores, features, site } from '@/config/site'
import { OG_IMAGE } from '@/lib/seo'
import { AliceAvatar } from '@/components/brand/alice'
import { PhoneMock } from '@/components/brand/mockups'
import { BillDecoder } from '@/components/home/bill-decoder'
import { CategoryExplorer } from '@/components/home/category-explorer'
import { BillQuiz } from '@/components/home/bill-quiz'
import { QuickEstimate } from '@/components/home/quick-estimate'
import { SearchBox } from '@/components/content/search-box'
import { NewsletterForm } from '@/components/forms/newsletter-form'
import { WaitlistForm } from '@/components/forms/waitlist-form'
import { Reveal } from '@/components/ui/reveal'
import { buttonClass } from '@/components/ui/primitives'
import { CheckList, CtaLink, InquiryBand, NavCta, NumberedSteps, TitledGrid } from '@/components/organizations/org-ui'
import { TrackedLink } from '@/components/organizations/tracking'

const shareTitle = 'Billix: Making household expenses easier to understand, manage and afford'
export const metadata: Metadata = {
  openGraph: { type: 'website', siteName: 'Billix', url: '/', title: shareTitle, description: site.description, images: [OG_IMAGE] },
  twitter: { card: 'summary_large_image', title: shareTitle, description: site.description },
}

function Heading({ id, children, action, lede }: { id?: string; children: React.ReactNode; action?: React.ReactNode; lede?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <h2 id={id} className="text-[clamp(2rem,4.2vw,3.2rem)] font-extrabold leading-[1.02] text-teal-deep">{children}</h2>
        {lede && <p className="mt-4 text-lg leading-relaxed text-muted">{lede}</p>}
      </div>
      {action}
    </div>
  )
}

const more = (href: string, label: string) => (
  <Link href={href} className="group inline-flex shrink-0 items-center gap-1.5 font-semibold text-teal-ink">
    {label} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
  </Link>
)

export default function HomePage() {
  const explorer = getCategories().map((c) => ({
    slug: c.slug,
    shortName: categoryMeta(c.slug).shortName,
    tagline: toPlainText(c.tagline),
    charges: c.commonCharges.slice(0, 5).map((x) => x.name),
    whyRise: c.whyCostsRise.slice(0, 3).map((x) => toPlainText(x.title)),
    faq: c.faqs[0]?.q,
  }))
  const videos = getVideos()
  const feature = videos.find((v) => v.slug === 'electric-bill-line-by-line')
  const rail = videos.filter((v) => v.slug !== feature?.slug && v.category !== 'channel')

  return (
    <>
      {/* 1. Hero */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="container-x grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[1fr_27rem] lg:gap-14 lg:py-20">
          <div className="animate-rise">
            <h1 className="text-[clamp(2.4rem,6vw,4.6rem)] font-extrabold leading-[0.98] tracking-[-0.045em] text-teal-deep">
              Making household expenses easier to understand, manage and <span className="mark whitespace-nowrap text-teal-night">afford.</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">Billix provides practical financial education, household affordability resources and technology solutions for individuals, families and the organizations that serve them.</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <TrackedLink href="/organizations" event="institutional_cta_clicked" eventProps={{ cta: 'Solutions for organizations' }} className={buttonClass('dark', 'lg', 'group')}>
                Solutions for organizations <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </TrackedLink>
              <Link href="/learn" className={buttonClass('ghost', 'lg')}>Explore free resources</Link>
            </div>
            <SearchBox size="md" className="mt-8 max-w-xl" />
          </div>
          <div className="mx-auto w-full max-w-md lg:max-w-none">
            <BillDecoder />
          </div>
        </div>
      </section>

      {/* 2. Two ways to use Billix */}
      <section aria-labelledby="two-ways" className="py-16 sm:py-20">
        <div className="container-x">
          <h2 id="two-ways" className="sr-only">Two ways to use Billix</h2>
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="flex flex-col rounded-[var(--radius-panel)] border border-line bg-paper p-8 sm:p-10">
              <h3 className="text-[clamp(1.6rem,2.8vw,2.1rem)] font-extrabold leading-tight text-teal-deep">For individuals and families</h3>
              <p className="mt-3 text-lg text-muted">Understand your household bills, explore educational resources, use free calculators and make more informed financial decisions.</p>
              <div className="mt-auto pt-7">
                <Link href="/learn" className={buttonClass('ghost', 'lg')}>Explore resources</Link>
              </div>
            </div>
            <div className="flex flex-col rounded-[var(--radius-panel)] bg-teal-deep p-8 text-cream sm:p-10">
              <h3 className="text-[clamp(1.6rem,2.8vw,2.1rem)] font-extrabold leading-tight">For organizations</h3>
              <p className="mt-3 text-lg text-cream/80">Deliver practical financial education, support household affordability initiatives and explore institutional technology solutions.</p>
              <div className="mt-auto pt-7">
                <TrackedLink href="/organizations" event="institutional_cta_clicked" eventProps={{ cta: 'Explore organizational solutions' }} className={buttonClass('primary', 'lg', 'h-auto min-h-13 py-3 text-center')}>
                  Explore organizational solutions <ArrowRight className="size-4 shrink-0" aria-hidden />
                </TrackedLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Institutional solutions */}
      <section aria-labelledby="solutions" className="border-y border-line bg-paper py-16 sm:py-20">
        <div className="container-x">
          <Heading id="solutions" action={more('/organizations/programs', 'Compare all programs')} lede="Programs and services organizations can engage Billix to deliver, adapted to the people they serve.">
            Solutions for organizations
          </Heading>
          <ul className="mt-10 grid gap-x-12 md:grid-cols-2">
            {featuredOfferings.map((o, i) => (
              <li key={o.id} className={`border-b border-line py-7 ${i === 0 ? 'border-t' : ''} ${i === 1 ? 'md:border-t' : ''}`}>
                <h3 className="text-xl font-extrabold text-teal-deep">
                  <Link href={o.href} className="hover:underline hover:decoration-gold hover:decoration-[3px] hover:underline-offset-4">{o.name}</Link>
                </h3>
                <p className="mt-2 text-muted">{o.summary}</p>
                <div className="mt-4"><CtaLink cta={o.cta} variant="ghost" size="sm" /></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 4. Organizations we serve */}
      <section aria-labelledby="serve" className="py-16 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <Heading id="serve" lede="Billix works with organizations that help households manage the cost of everyday living.">Organizations we serve</Heading>
          <ul className="grid gap-x-8 sm:grid-cols-2">
            {audiencesServed.map((a) => (
              <li key={a.label} className="border-b border-line">
                <Link href={a.href} className="group flex items-center justify-between gap-4 py-4 font-semibold text-teal-deep">
                  {a.label}
                  <ArrowRight className="size-4 shrink-0 text-teal transition-transform group-hover:translate-x-1" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5. Featured program */}
      <section aria-labelledby="featured-program" className="bg-teal-deep py-16 text-cream sm:py-20">
        <div className="container-x">
          <h2 id="featured-program" className="max-w-3xl text-[clamp(2rem,4vw,3rem)] font-extrabold leading-[1.04]">The Household Financial Readiness Pilot</h2>
          <p className="mt-4 max-w-2xl text-lg text-cream/80">Two instructor-led sessions that prepare participants for the real costs of maintaining a household.</p>
          <div className="mt-10 grid gap-10 md:grid-cols-3">
            <div>
              <h3 className="text-lg font-bold text-gold">Who it serves</h3>
              <p className="mt-2 text-cream/80">First-time renters and homebuyers, young adults, college students, workforce program participants and families navigating financial transitions. Up to 25 participants per pilot.</p>
            </div>
            <div>
              <h3 className="text-lg font-bold text-gold">What participants learn</h3>
              <p className="mt-2 text-cream/80">Session one, {pilot.sessions[0].title.toLowerCase()}; session two, {pilot.sessions[1].title.toLowerCase()}. Participants read bills, plan monthly expenses and find assistance.</p>
            </div>
            <div>
              <h3 className="text-lg font-bold text-gold">What organizations receive</h3>
              <p className="mt-2 text-cream/80">Program delivery, participant materials, assessments before and after, aggregate feedback and a summary report.</p>
            </div>
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <NavCta href="/organizations/financial-readiness" label="Explore the pilot" variant="primary" />
            <CtaLink cta={{ label: 'Request pilot information', service: 'financial-readiness-pilot', request: 'information' }} variant="ghost" className="text-cream ring-cream/40 hover:bg-cream/10" />
          </div>
        </div>
      </section>

      {/* 6. Household education topics */}
      <section aria-labelledby="topics" className="container-x py-20 sm:py-24">
        <Reveal><Heading id="topics" action={more('/categories', 'All bill guides')} lede="Free guides to 12 kinds of household bills. Pick one to see what’s really in it.">Household education topics</Heading></Reveal>
        <Reveal className="mt-10"><CategoryExplorer categories={explorer} /></Reveal>
      </section>

      {/* 7. Tools and resources */}
      <section aria-labelledby="tools" className="bg-mist py-20 sm:py-24">
        <div className="container-x space-y-16">
          <Reveal><Heading id="tools" action={more('/tools', 'All tools')} lede="Free, with no sign-up. The same kinds of examples Billix uses in its programs.">Try the free tools</Heading></Reveal>
          <Reveal><BillQuiz /></Reveal>
          <div>
            <Reveal><h3 className="text-[clamp(1.5rem,3vw,2.2rem)] font-extrabold leading-tight text-teal-deep">What would your electric bill be?</h3></Reveal>
            <Reveal className="mt-8"><QuickEstimate /></Reveal>
          </div>
        </div>
      </section>

      {feature && (
        <section aria-labelledby="videos" className="container-x py-20 sm:py-24">
          <Reveal><Heading id="videos" action={more('/videos', 'Video library')}>Bills explained in a few minutes</Heading></Reveal>
          <div className="mt-10 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
            <Reveal>
              <Link href={`/videos/${feature.slug}`} className="group block overflow-hidden rounded-[var(--radius-panel)] bg-teal-night">
                <div className="relative aspect-video">
                  <Image src={feature.thumbnail} alt="" fill sizes="(min-width: 1024px) 700px, 100vw" className="object-cover transition duration-700 group-hover:scale-[1.03]" />
                  <span className="absolute inset-0 grid place-items-center"><span className="grid size-20 place-items-center rounded-full bg-gold text-teal-night shadow-2xl transition group-hover:scale-110"><Play className="ml-1 size-8" fill="currentColor" aria-hidden /></span></span>
                </div>
                <div className="flex items-center justify-between gap-4 p-5 text-cream">
                  <p className="font-display text-xl font-bold leading-snug">{feature.title}</p>
                  <span className="shrink-0 rounded-md bg-cream/10 px-2 py-1 text-sm">{feature.duration}</span>
                </div>
              </Link>
            </Reveal>
            <ul className="grid gap-3">
              {rail.slice(0, 4).map((v, i) => (
                <Reveal as="li" key={v.slug} delay={i * 60}>
                  <Link href={`/videos/${v.slug}`} className="group flex items-center gap-4 rounded-2xl bg-paper p-2.5 pr-4 ring-1 ring-line transition hover:ring-teal/40">
                    <span className="relative aspect-video w-36 shrink-0 overflow-hidden rounded-xl bg-teal-night">
                      <Image src={v.thumbnail} alt="" fill sizes="144px" className="object-cover object-top transition group-hover:scale-105" />
                    </span>
                    <span>
                      <span className="text-xs font-bold text-teal-ink">{v.kind === 'short' ? 'Short' : 'Video'} · {v.duration}</span>
                      <span className="mt-0.5 block font-display font-bold leading-snug text-teal-deep">{v.title}</span>
                    </span>
                  </Link>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* App, newsletter and bill questions, for individuals */}
      <section aria-labelledby="app-h" className="container-x pb-20 sm:pb-24">
        <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
          <Reveal className="relative overflow-hidden rounded-[var(--radius-panel)] bg-teal-night p-8 text-cream sm:p-10">
            <div className="grid items-center gap-8 sm:grid-cols-[1fr_auto]">
              <div>
                <p className="text-sm font-bold text-gold">The Billix app{features.appLaunched ? '' : ' · coming soon'}</p>
                <h2 id="app-h" className="mt-3 text-[clamp(1.8rem,3.4vw,2.6rem)] font-extrabold leading-[1.05]">Every household bill, one calm screen.</h2>
                <ul className="mt-6 grid gap-2.5 text-cream/85">
                  {[{ I: Bell, t: 'Due-date reminders' }, { I: ScanLine, t: 'Scan a bill to understand it' }, { I: MessageCircle, t: 'Ask Alice' }, { I: Calculator, t: 'Calculators on the go' }].map(({ I, t }) => (
                    <li key={t} className="flex items-center gap-2.5"><I className="size-4.5 text-gold" aria-hidden />{t}</li>
                  ))}
                </ul>
                <div className="mt-7 max-w-md">
                  {features.appLaunched ? (
                    <div className="flex gap-3">{appStores.ios && <Link href={appStores.ios} className="rounded-full bg-gold px-5 py-3 font-semibold text-teal-night">App Store</Link>}{appStores.android && <Link href={appStores.android} className="rounded-full bg-gold px-5 py-3 font-semibold text-teal-night">Google Play</Link>}</div>
                  ) : (
                    <WaitlistForm list="app" dark />
                  )}
                </div>
              </div>
              <PhoneMock className="mx-auto hidden rotate-[4deg] sm:block" />
            </div>
          </Reveal>
          <div className="flex flex-col gap-6">
            <Reveal delay={100} className="flex flex-1 flex-col rounded-[var(--radius-panel)] bg-gold-soft p-8 sm:p-10">
              <div className="flex items-center gap-3">
                <AliceAvatar size={56} mood="wink" />
                <p className="font-display text-xl font-extrabold text-teal-deep">The Billix Brief</p>
              </div>
              <h2 className="mt-5 text-[clamp(1.6rem,2.8vw,2.1rem)] font-extrabold leading-[1.05] text-teal-deep">Smarter bills, delivered to your inbox.</h2>
              <p className="mb-6 mt-3 text-teal-deep/80">One short, sourced email about the bills you pay. No spam.</p>
              <div className="mt-auto"><NewsletterForm source="home" /></div>
            </Reveal>
            <Reveal delay={160} className="rounded-[var(--radius-panel)] border border-line bg-paper p-6">
              <h2 className="text-lg font-extrabold text-teal-deep">Confused by a bill?</h2>
              <p className="mt-1 text-muted">Send us your question. The most common ones become new guides and videos.</p>
              <Link href="/community#ask" className="mt-3 inline-flex items-center gap-1.5 font-semibold text-teal-ink underline decoration-gold decoration-2 underline-offset-4 hover:decoration-4">Ask a question <ArrowRight className="size-4" aria-hidden /></Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 8. Why Billix */}
      <section aria-labelledby="why" className="border-y border-line bg-paper py-16 sm:py-20">
        <div className="container-x">
          <Heading id="why" lede={<>Bridging the gap between traditional financial education and the everyday expenses households actually manage. Read our <Link href="/editorial-standards" className="font-semibold text-teal-ink underline">editorial standards</Link>.</>}>Why Billix</Heading>
          <div className="mt-10"><TitledGrid items={differentiators} /></div>
        </div>
      </section>

      {/* 9. How organizations work with Billix */}
      <section aria-labelledby="how" className="py-16 sm:py-20">
        <div className="container-x">
          <Heading id="how" action={more('/organizations', 'Programs for organizations')}>How organizations work with Billix</Heading>
          <div className="mt-10"><NumberedSteps steps={engagementSteps} /></div>
          <div className="mt-10">
            <CheckList items={['No account needed to start a conversation', 'A written proposal with itemized pricing before any commitment', 'Programs adapted to your state, participants and schedule']} columns={3} className="text-[0.98rem] text-muted" />
          </div>
        </div>
      </section>

      {/* 10. Final institutional call to action */}
      <InquiryBand
        title="Help your community build greater household financial confidence."
        body="Explore how Billix can complement your existing financial education, housing stability, workforce development or community affordability initiatives."
        primary={{ label: 'Contact our team', request: 'consultation' }}
        secondary={{ label: 'Request a proposal', request: 'proposal' }}
      />
    </>
  )
}
