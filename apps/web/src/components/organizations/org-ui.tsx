import Link from 'next/link'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { ReactNode } from 'react'
import { ArrowRight, Check, ChevronRight, Plus } from 'lucide-react'
import { buttonClass } from '@/components/ui/primitives'
import { inquiryHref } from '@/lib/inquiry'
import { breadcrumbJsonLd, jsonLd } from '@/lib/seo'
import { statusLabels, type CapabilityStatus, type Cta, type Faq, type Offering } from '@/content/organizations'
import { TrackedLink } from './tracking'

export interface Crumb {
  label: string
  href: string
}

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />
}

/** Visible breadcrumb trail plus BreadcrumbList structured data. The last item is the current page. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const all = [{ label: 'Home', href: '/' }, ...items]
  return (
    <>
      <nav aria-label="Breadcrumb" className="text-sm">
        <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-muted">
          {all.map((c, i) => (
            <li key={c.href} className="flex items-center gap-1.5">
              {i > 0 && <ChevronRight className="size-3.5 shrink-0 text-muted/70" aria-hidden />}
              {i === all.length - 1 ? (
                <span aria-current="page" className="font-medium text-teal-deep">{c.label}</span>
              ) : (
                <Link href={c.href} className="hover:text-teal-deep hover:underline">{c.label}</Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd data={breadcrumbJsonLd(all)} />
    </>
  )
}

/** Button classes that let long labels wrap on narrow screens instead of overflowing. */
export const ctaClass = (variant: 'primary' | 'ghost' | 'dark' | 'secondary', size: 'md' | 'lg' | 'sm', className?: string) =>
  twMerge(buttonClass(variant, size), size === 'lg' ? 'h-auto min-h-13 py-3' : 'h-auto min-h-11 py-2.5', 'text-center leading-snug', className)

/** Button-styled link to the inquiry form with the service and request type preselected. */
export function CtaLink({ cta, variant = 'primary', size = 'lg', className }: { cta: Cta; variant?: 'primary' | 'ghost' | 'dark' | 'secondary'; size?: 'md' | 'lg' | 'sm'; className?: string }) {
  return (
    <TrackedLink
      href={inquiryHref(cta.service, cta.request, cta.type)}
      event="institutional_cta_clicked"
      eventProps={{ cta: cta.label, service: cta.service, request_type: cta.request, organization_type: cta.type }}
      className={ctaClass(variant, size, className)}
    >
      {cta.label}
      {variant === 'primary' && <ArrowRight className="size-4" aria-hidden />}
    </TrackedLink>
  )
}

/** Button-styled internal link that records an institutional CTA click. */
export function NavCta({ href, label, variant = 'ghost', size = 'lg', className }: { href: string; label: string; variant?: 'primary' | 'ghost' | 'dark' | 'secondary'; size?: 'md' | 'lg' | 'sm'; className?: string }) {
  return (
    <TrackedLink href={href} event="institutional_cta_clicked" eventProps={{ cta: label }} className={ctaClass(variant, size, className)}>
      {label}
      {variant === 'primary' && <ArrowRight className="size-4" aria-hidden />}
    </TrackedLink>
  )
}

export function OrgHero({ crumbs, title, lede, children, aside }: { crumbs: Crumb[]; title: ReactNode; lede: ReactNode; children?: ReactNode; aside?: ReactNode }) {
  return (
    <header className="border-b border-line bg-paper">
      <div className="container-x pb-14 pt-8 sm:pb-16 sm:pt-10">
        <Breadcrumbs items={crumbs} />
        <div className={clsx('mt-8 grid gap-10', aside && 'lg:grid-cols-[1fr_22rem] lg:items-start lg:gap-14')}>
          <div className="max-w-3xl">
            <h1 className="text-[clamp(2.2rem,4.8vw,3.6rem)] font-extrabold leading-[1.02] tracking-[-0.035em] text-teal-deep">{title}</h1>
            <div className="mt-5 max-w-2xl space-y-3 text-lg leading-relaxed text-muted sm:text-xl">{lede}</div>
            {children && <div className="mt-8 flex flex-wrap items-center gap-3">{children}</div>}
          </div>
          {aside}
        </div>
      </div>
    </header>
  )
}

/** A quiet summary panel for the hero: a heading and label/value rows. */
export function GlancePanel({ title, rows }: { title: string; rows: [string, ReactNode][] }) {
  return (
    <aside aria-label={title} className="rounded-[var(--radius-card)] border border-line bg-cream p-6">
      <h2 className="text-base font-bold text-teal-deep">{title}</h2>
      <dl className="mt-4 divide-y divide-line">
        {rows.map(([k, v]) => (
          <div key={k} className="grid gap-1 py-3 first:pt-0 last:pb-0">
            <dt className="text-sm font-semibold text-muted">{k}</dt>
            <dd className="text-[0.98rem] text-ink">{v}</dd>
          </div>
        ))}
      </dl>
    </aside>
  )
}

export function H2({ id, children, lede, className }: { id?: string; children: ReactNode; lede?: ReactNode; className?: string }) {
  return (
    <div className={clsx('max-w-3xl', className)}>
      <h2 id={id} className="text-[clamp(1.75rem,3.4vw,2.5rem)] font-extrabold leading-[1.06] text-teal-deep">{children}</h2>
      {lede && <p className="mt-4 text-lg leading-relaxed text-muted">{lede}</p>}
    </div>
  )
}

export function CheckList({ items, columns = 1, className }: { items: ReactNode[]; columns?: 1 | 2 | 3; className?: string }) {
  return (
    <ul className={clsx('grid gap-x-8 gap-y-3', columns === 2 && 'sm:grid-cols-2', columns === 3 && 'sm:grid-cols-2 lg:grid-cols-3', className)}>
      {items.map((it, i) => (
        <li key={i} className="flex gap-3">
          <Check className="mt-1 size-4.5 shrink-0 text-teal" aria-hidden strokeWidth={2.5} />
          <span>{it}</span>
        </li>
      ))}
    </ul>
  )
}

/** Titled items laid out as a definition grid (not cards). */
export function TitledGrid({ items, columns = 3 }: { items: { title: string; body: ReactNode }[]; columns?: 2 | 3 }) {
  return (
    <dl className={clsx('grid gap-x-10 gap-y-8', columns === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3')}>
      {items.map((it) => (
        <div key={it.title} className="border-t-2 border-teal-deep/80 pt-4">
          <dt className="font-display text-lg font-bold text-teal-deep">{it.title}</dt>
          <dd className="mt-1.5 text-muted">{it.body}</dd>
        </div>
      ))}
    </dl>
  )
}

export function NumberedSteps({ steps, tone = 'light' }: { steps: { title: string; body: ReactNode }[]; tone?: 'light' | 'dark' }) {
  return (
    <ol className="grid gap-6 md:grid-cols-2 lg:grid-cols-5 lg:gap-5">
      {steps.map((s, i) => (
        <li key={s.title} className={clsx('relative border-t-2 pt-5', tone === 'dark' ? 'border-gold' : 'border-teal-deep/80')}>
          <h3 className={clsx('text-lg font-bold leading-snug', tone === 'dark' ? 'text-cream' : 'text-teal-deep')}>
            <span className={clsx('mr-1.5', tone === 'dark' ? 'text-gold' : 'text-teal-ink')}>{i + 1}.</span>
            {s.title}
          </h3>
          <p className={clsx('mt-2 text-[0.96rem]', tone === 'dark' ? 'text-cream/75' : 'text-muted')}>{s.body}</p>
        </li>
      ))}
    </ol>
  )
}

/** A vertical ordered list, for longer step sequences such as the methodology. */
export function StepList({ steps }: { steps: { title: string; body: ReactNode }[] }) {
  return (
    <ol className="divide-y divide-line border-y border-line">
      {steps.map((s, i) => (
        <li key={s.title} className="grid gap-2 py-5 sm:grid-cols-[3.5rem_14rem_1fr] sm:items-baseline sm:gap-6">
          <span className="font-mono text-sm font-bold text-teal-ink">{String(i + 1).padStart(2, '0')}</span>
          <h3 className="text-lg font-bold text-teal-deep">{s.title}</h3>
          <p className="text-muted">{s.body}</p>
        </li>
      ))}
    </ol>
  )
}

export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {faqs.map((f) => (
        <details key={f.q} className="group py-1">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 rounded-lg py-4 text-left font-display text-lg font-bold text-teal-deep [&::-webkit-details-marker]:hidden">
            {f.q}
            <Plus className="mt-1 size-5 shrink-0 text-teal transition-transform group-open:rotate-45" aria-hidden />
          </summary>
          <p className="max-w-3xl pb-5 text-muted">{f.a}</p>
        </details>
      ))}
    </div>
  )
}

/** Availability as plain text with a small marker (no pills). */
export function StatusLabel({ status, className }: { status: CapabilityStatus; className?: string }) {
  const dot: Record<CapabilityStatus, string> = {
    available: 'bg-success',
    demo: 'bg-teal',
    pilot: 'bg-gold',
    'in-development': 'bg-gold',
    proposed: 'border border-muted bg-transparent',
  }
  return (
    <p className={clsx('flex items-center gap-2 text-sm font-semibold text-teal-deep', className)}>
      <span className={clsx('inline-block size-2.5 rounded-full', dot[status])} aria-hidden />
      {statusLabels[status].label}
    </p>
  )
}

/** Offerings as rows: what it is, who it's for, what's included, next step. */
export function OfferingRows({ items, headingLevel = 3 }: { items: Offering[]; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? 'h2' : 'h3'
  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map((o) => (
        <li key={o.id} className="grid gap-6 py-9 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
          <div>
            <H className="text-[clamp(1.35rem,2.4vw,1.75rem)] font-extrabold leading-tight text-teal-deep">
              <Link href={o.href} className="hover:underline hover:decoration-gold hover:decoration-[3px] hover:underline-offset-4">{o.name}</Link>
            </H>
            <p className="mt-3 text-[1.03rem] leading-relaxed text-ink">{o.summary}</p>
            <p className="mt-3 text-[0.96rem] text-muted"><span className="font-semibold text-teal-deep">Intended for: </span>{o.forWhom}</p>
          </div>
          <div className="flex flex-col gap-5">
            <div>
              <p className="text-sm font-bold text-teal-deep">Example deliverables</p>
              <CheckList items={o.deliverables} className="mt-3 text-[0.96rem]" />
            </div>
            <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3">
              <CtaLink cta={o.cta} size="md" />
              <Link href={o.href} className="font-semibold text-teal-ink underline decoration-gold decoration-2 underline-offset-4 hover:decoration-4">
                Learn more<span className="sr-only"> about {o.name}</span>
              </Link>
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}

/** Closing call to action used at the end of institutional pages. */
export function InquiryBand({ title, body, primary, secondary }: { title: ReactNode; body: ReactNode; primary: Cta; secondary?: Cta }) {
  return (
    <section aria-labelledby="inquiry-band" className="bg-teal-deep py-16 text-cream sm:py-20">
      <div className="container-x grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end">
        <div>
          <h2 id="inquiry-band" className="text-[clamp(1.8rem,3.6vw,2.7rem)] font-extrabold leading-[1.05] text-cream">{title}</h2>
          <p className="mt-4 max-w-2xl text-lg text-cream/80">{body}</p>
        </div>
        <div className="flex flex-wrap gap-3 lg:justify-end">
          <CtaLink cta={primary} />
          {secondary && <CtaLink cta={secondary} variant="ghost" className="text-cream ring-cream/40 hover:bg-cream/10" />}
        </div>
      </div>
    </section>
  )
}

/** Short related-links list for the end of a page. */
export function RelatedLinks({ title = 'Related', links }: { title?: string; links: { label: string; href: string; body?: string }[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="text-xl font-extrabold text-teal-deep">{title}</h2>
      <ul className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="group block">
              <span className="font-semibold text-teal-ink underline decoration-gold decoration-2 underline-offset-4 group-hover:decoration-4">{l.label}</span>
              {l.body && <span className="mt-1 block text-[0.95rem] text-muted">{l.body}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
