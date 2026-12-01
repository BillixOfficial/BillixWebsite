import { ArrowRight } from 'lucide-react'
import { clsx } from 'clsx'
import { TrackedLink } from './tracking'

const copy = {
  article: {
    text: 'Are you an organization looking to provide household financial education to your community?',
    link: 'Explore Billix’s educational programs',
    href: '/organizations/programs',
  },
  calculator: {
    text: 'Interested in bringing practical household expense tools into your organization’s financial education program?',
    link: 'See programs for organizations',
    href: '/organizations',
  },
  video: {
    text: 'Teaching household bills to a group?',
    link: 'Explore curriculum licensing and instructor-led programs for organizations',
    href: '/organizations/curriculum-licensing',
  },
} as const

/** A quiet, single-line pointer from consumer pages to the institutional offerings. */
export function ForOrganizationsNote({ context, className }: { context: keyof typeof copy; className?: string }) {
  const c = copy[context]
  return (
    <aside aria-label="For organizations" className={clsx('no-print border-t border-line pt-6 text-[0.95rem] text-muted', className)}>
      <p>
        {c.text}{' '}
        <TrackedLink href={c.href} event="institutional_cta_clicked" eventProps={{ cta: `consumer-${context}` }} className="inline-flex items-center gap-1 font-semibold text-teal-ink underline decoration-gold decoration-2 underline-offset-4 hover:decoration-4">
          {c.link}
          <ArrowRight className="size-3.5" aria-hidden />
        </TrackedLink>
      </p>
    </aside>
  )
}
