import Link from 'next/link'
import { AliceFace } from '@/components/brand/alice'
import { QuestionForm } from '@/components/forms/contact-forms'
import { PageHeader, Section } from '@/components/ui/primitives'
import { pageMetadata } from '@/lib/seo'

/**
 * Bill of the Month (the monthly drawing) closed to new entries on November 30, 2026.
 * The address stays live because videos and old posts link here; it now points
 * people to the bill-question form instead.
 */
export const metadata = pageMetadata({
  title: 'Bill of the Month has ended',
  description: 'Bill of the Month is closed to new entries. You can still send Billix a question about a household bill.',
  path: '/bill-of-the-month',
  noindex: true,
})

export default function BillOfTheMonthPage() {
  return (
    <>
      <PageHeader
        title="Bill of the Month has ended."
        lede="We’re no longer running the Bill of the Month drawing, and it’s closed to new entries. You can still ask us about a confusing bill: tell us what’s on it, and the most common questions become guides and videos."
        aside={<AliceFace mood="magnifier" size={260} />}
      />
      <Section>
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <section id="ask" aria-labelledby="ask-h" className="rounded-[var(--radius-panel)] border border-line bg-paper p-6 sm:p-8">
            <h2 id="ask-h" className="text-2xl font-semibold text-teal-deep">Ask about a bill</h2>
            <p className="mb-6 mt-2 text-muted">Describe the charge or line that confuses you. Leave out names, addresses and account numbers.</p>
            <QuestionForm />
          </section>
          <aside className="space-y-5 text-[0.98rem] text-muted">
            <p>
              Looking for a quick answer? Start with the <Link href="/categories" className="font-semibold text-teal-ink underline">bill guides</Link>, the{' '}
              <Link href="/glossary" className="font-semibold text-teal-ink underline">glossary</Link> or the{' '}
              <Link href="/videos" className="font-semibold text-teal-ink underline">videos with Alice</Link>.
            </p>
            <p>
              If you entered Bill of the Month before it closed, the{' '}
              <Link href="/legal/bill-of-the-month-rules" className="font-semibold text-teal-ink underline">official rules</Link> still describe how entries are handled. Questions:{' '}
              <a href="mailto:info@billixapp.com" className="font-semibold text-teal-ink underline">info@billixapp.com</a>.
            </p>
          </aside>
        </div>
      </Section>
    </>
  )
}
