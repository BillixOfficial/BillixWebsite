/**
 * Customer case studies. NONE are published: Billix has no case study it can verify
 * yet, and the site must never show placeholder or fictional customers or results.
 *
 * To publish one, every approval below must be true and backed by a written record
 * (see the internal case-study template and checklist). The content-integrity test
 * fails if a case study is published without all approvals. No page renders case
 * studies until `publishedCaseStudies` is non-empty and a route is added for them.
 */

export interface CaseStudy {
  slug: string
  customer: string
  customerType: string
  background: string
  challenge: string
  objectives: string[]
  servicesDelivered: string[]
  participation: string
  assessmentMethod: string
  results: string[]
  /** Required context for results: sample size, self-reporting, no control group, etc. */
  limitations: string
  feedback?: string[]
  lessonsLearned: string[]
  quote?: { text: string; name: string; title: string }
  nextSteps?: string
  approvals: {
    /** The customer approved the full text in writing. */
    customerWritten: boolean
    /** Every number was checked against assessment and attendance records. */
    dataVerified: boolean
    /** The quote (if any) was approved in writing by the person quoted. */
    quoteApproved: boolean
    /** Contains no participant personal information. */
    noParticipantData: boolean
  }
  published: boolean
}

export const caseStudies: CaseStudy[] = []

export const isPublishable = (c: CaseStudy) =>
  c.approvals.customerWritten && c.approvals.dataVerified && c.approvals.noParticipantData && (!c.quote || c.approvals.quoteApproved)

export const publishedCaseStudies = caseStudies.filter((c) => c.published && isPublishable(c))
