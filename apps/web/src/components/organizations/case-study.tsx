import type { CaseStudy } from '@/content/case-studies'
import { isPublishable } from '@/content/case-studies'
import { CheckList, H2 } from './org-ui'

/**
 * Renders a verified customer case study. Not used on any page yet: there are no
 * verified case studies. Refuses to render anything that hasn't cleared every approval.
 */
export function CaseStudyView({ study }: { study: CaseStudy }) {
  if (!study.published || !isPublishable(study)) return null
  return (
    <article aria-labelledby={`cs-${study.slug}`} className="space-y-10">
      <header>
        <p className="text-sm font-semibold text-muted">{study.customerType}</p>
        <h2 id={`cs-${study.slug}`} className="mt-1 text-[clamp(1.8rem,3.6vw,2.6rem)] font-extrabold text-teal-deep">{study.customer}</h2>
      </header>
      <section>
        <H2>Background and challenge</H2>
        <p className="mt-4 max-w-3xl text-ink">{study.background}</p>
        <p className="mt-3 max-w-3xl text-ink">{study.challenge}</p>
      </section>
      <section className="grid gap-10 lg:grid-cols-2">
        <div>
          <h3 className="text-xl font-extrabold text-teal-deep">Program objectives</h3>
          <CheckList items={study.objectives} className="mt-4" />
        </div>
        <div>
          <h3 className="text-xl font-extrabold text-teal-deep">Services delivered</h3>
          <CheckList items={study.servicesDelivered} className="mt-4" />
        </div>
      </section>
      <section>
        <h3 className="text-xl font-extrabold text-teal-deep">Participation and assessment</h3>
        <p className="mt-3 text-ink">{study.participation}</p>
        <p className="mt-2 text-muted">{study.assessmentMethod}</p>
      </section>
      <section>
        <h3 className="text-xl font-extrabold text-teal-deep">Results</h3>
        <CheckList items={study.results} className="mt-4" />
        <p className="mt-4 text-sm text-muted"><strong>Limitations:</strong> {study.limitations}</p>
      </section>
      {study.quote && (
        <figure className="border-l-4 border-gold pl-6">
          <blockquote className="font-display text-xl text-teal-deep">“{study.quote.text}”</blockquote>
          <figcaption className="mt-2 text-muted">{study.quote.name}, {study.quote.title}</figcaption>
        </figure>
      )}
      <section>
        <h3 className="text-xl font-extrabold text-teal-deep">Lessons learned</h3>
        <CheckList items={study.lessonsLearned} className="mt-4" />
        {study.nextSteps && <p className="mt-4 text-ink">{study.nextSteps}</p>}
      </section>
    </article>
  )
}
