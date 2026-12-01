import type { InquiryService, OrganizationType, RequestType } from '@/lib/inquiry'

/**
 * Institutional (B2B) content: services, audiences, the flagship pilot, workshop
 * topics, technology status and FAQs. Rules for everything in this file:
 * - No prices. Pricing is given only in a written proposal.
 * - No customers, partners, results, statistics, certifications or endorsements
 *   that can't be verified. Outcomes are learning objectives, not results.
 * - Technology capabilities carry an honest status; nothing planned is "available".
 * The content-integrity tests enforce the price rule and check every link.
 */

export interface Cta {
  label: string
  service?: InquiryService
  request?: RequestType
  type?: OrganizationType
}

export interface Faq {
  q: string
  a: string
}

export interface Offering {
  id: Extract<InquiryService, 'workshops' | 'financial-readiness-pilot' | 'curriculum-licensing' | 'sponsored-programs' | 'utility-assistance' | 'staff-training'>
  name: string
  href: string
  summary: string
  forWhom: string
  deliverables: string[]
  cta: Cta
}

export const offerings: Offering[] = [
  {
    id: 'financial-readiness-pilot',
    name: 'Household Financial Readiness Pilot',
    href: '/organizations/financial-readiness',
    summary: 'Our flagship program: two instructor-led sessions that prepare participants for the real costs of maintaining a household, with assessments before and after and a summary report for your organization.',
    forWhom: 'Organizations that want a defined first engagement for a group of up to 25 participants.',
    deliverables: ['Two instructor-led sessions', 'Digital participant handbook and expense planning worksheet', 'Localized utility assistance resource guide', 'Pre- and post-program assessments, feedback survey and summary report'],
    cta: { label: 'Request pilot information', service: 'financial-readiness-pilot', request: 'information' },
  },
  {
    id: 'workshops',
    name: 'Community Workshops',
    href: '/organizations/workshops',
    summary: 'Single sessions of 60 to 90 minutes on reading household bills, planning for recurring costs and finding assistance, built around practical exercises with sample bills.',
    forWhom: 'Nonprofits, housing counselors, credit unions, libraries and community groups that host education events.',
    deliverables: ['A 60 to 90 minute session, live online or in person', 'Fictional sample bills and practical exercises', 'Digital participant handout', 'Participant feedback form and a short summary'],
    cta: { label: 'Request a workshop', service: 'workshops', request: 'proposal' },
  },
  {
    id: 'curriculum-licensing',
    name: 'Curriculum Licensing',
    href: '/organizations/curriculum-licensing',
    summary: 'License Billix lessons, facilitator guides, workbooks and videos so your own staff can teach household bill and expense education inside the programs you already run.',
    forWhom: 'Organizations with established classes or counseling that want specialized material without building it from scratch.',
    deliverables: ['Facilitator guides and lesson plans', 'Participant workbooks and sample bills', 'Presentation slides and educational videos', 'Assessments, localized resources and facilitator orientation'],
    cta: { label: 'Discuss licensing options', service: 'curriculum-licensing', request: 'consultation' },
  },
  {
    id: 'sponsored-programs',
    name: 'Sponsored Community Programs',
    href: '/organizations/sponsored-programs',
    summary: 'A financial institution, utility, foundation or company funds household financial education that Billix delivers with a community partner.',
    forWhom: 'Banks, credit unions, utilities, foundations and corporate community-impact teams.',
    deliverables: ['A program designed around the sponsor’s community goals', 'Workshops or a multi-session program with a community partner', 'Participant materials and assessments', 'Aggregate program reporting for the sponsor'],
    cta: { label: 'Discuss a sponsored program', service: 'sponsored-programs', request: 'consultation' },
  },
  {
    id: 'utility-assistance',
    name: 'Utility Assistance Solutions',
    href: '/organizations/utility-assistance',
    summary: 'Technology for household affordability programs. Assistance navigation content is live today; application intake is in development, and workflow tools are proposed for pilot partners.',
    forWhom: 'Utility assistance programs, hardship funds, intake agencies and utilities.',
    deliverables: ['A walkthrough of current tools and design concepts', 'Discovery of your intake and review workflow', 'A scoped pilot proposal, where there is a fit'],
    cta: { label: 'Request a demonstration', service: 'utility-assistance', request: 'demonstration' },
  },
  {
    id: 'staff-training',
    name: 'Staff Training',
    href: '/organizations/programs#staff-training',
    summary: 'Orientation for counselors, case managers and frontline staff on reading household bills and pointing people to assistance, plus facilitator orientation for licensed curriculum.',
    forWhom: 'Teams that answer household bill questions or will teach Billix material themselves.',
    deliverables: ['A live orientation session for your staff', 'Facilitator guide walkthrough', 'Reference materials for frontline staff'],
    cta: { label: 'Ask about staff training', service: 'staff-training', request: 'information' },
  },
]

export const getOffering = (id: Offering['id']) => offerings.find((o) => o.id === id)!

/** The five offerings featured across the institutional pages, in order. */
export const featuredOfferings = (['financial-readiness-pilot', 'workshops', 'curriculum-licensing', 'sponsored-programs', 'utility-assistance'] as const).map(getOffering)

// ---------------------------------------------------------------- the flagship pilot

export const pilot = {
  name: 'Billix Household Financial Readiness Pilot',
  structure: [
    'Two instructor-led educational sessions, 60 to 90 minutes each',
    'Up to 25 participants',
    'Digital participant handbook',
    'Household expense planning worksheet',
    'Localized utility assistance resource guide',
    'Pre-program assessment',
    'Post-program assessment',
    'Participant feedback survey',
    'Summary report for your organization (and sponsor, if any)',
  ],
  sessions: [
    {
      n: 1,
      title: 'Understanding Household Bills',
      topics: ['Common types of household bills', 'Reading utility statements', 'Billing periods', 'Usage-based charges', 'Fixed charges', 'Taxes and fees', 'Estimated readings', 'Common reasons bills increase', 'Recognizing potential billing errors'],
    },
    {
      n: 2,
      title: 'Managing Household Expenses and Accessing Assistance',
      topics: ['Planning for monthly household expenses', 'Comparing household service options', 'Understanding payment arrangements', 'Avoiding unnecessary fees', 'Identifying relevant assistance resources', 'Preparing to communicate with service providers', 'Creating a household expense action plan'],
    },
  ],
  objectives: ['Identify common household expenses', 'Recognize the key sections of a utility bill', 'Understand common billing terminology', 'Develop a basic household expense plan', 'Identify appropriate assistance resources', 'Practice communicating with utility providers'],
  receives: [
    { title: 'Program delivery', body: 'Two sessions delivered on the dates and in the format you agree with Billix.' },
    { title: 'Educational materials', body: 'Participant handbook, expense planning worksheet and a resource guide for your state and utilities.' },
    { title: 'Participant assessments', body: 'Short knowledge checks before and after the program.' },
    { title: 'Aggregate feedback', body: 'Participant feedback, summarized without names.' },
    { title: 'Summary reporting', body: 'A report on participation, assessment results and what participants asked about.' },
    { title: 'Recommendations', body: 'Suggestions for follow-up education based on what the group needed most.' },
  ],
  audiences: ['First-time renters', 'First-time homebuyers', 'Young adults', 'Workforce program participants', 'College students', 'Families navigating financial transitions', 'Community members seeking household expense education'],
  customization: [
    { title: 'Geographic location', body: 'Local utilities, state assistance programs and consumer protections.' },
    { title: 'Participant demographics', body: 'Examples and exercises that match your participants’ stage of life.' },
    { title: 'Existing initiatives', body: 'Fits alongside your financial coaching, housing or training curriculum.' },
    { title: 'Program duration', body: 'Session length adjusted to your schedule.' },
    { title: 'Delivery format', body: 'Live virtual sessions, in person where scheduling allows, or a mix.' },
    { title: 'Educational objectives', body: 'Emphasis on the topics your participants need most.' },
  ],
}

// ---------------------------------------------------------------- workshops

export interface WorkshopTopic {
  title: string
  summary: string
  /** Published Billix material the workshop draws on (verifiable on this site). */
  builtFrom: { label: string; href: string }[]
}

export const workshopTopics: WorkshopTopic[] = [
  {
    title: 'Understanding Your Electric Bill',
    summary: 'Supply and delivery charges, kilowatt-hours, fixed charges, taxes and how to check a bill line by line.',
    builtFrom: [
      { label: 'Electricity guide', href: '/categories/electricity' },
      { label: 'How to read your electric bill', href: '/learn/how-to-read-your-electric-bill' },
      { label: 'Line-by-line video', href: '/videos/electric-bill-line-by-line' },
      { label: 'Electricity cost calculator', href: '/tools/electricity-cost' },
    ],
  },
  {
    title: 'Household Bills 101',
    summary: 'The recurring bills most households pay, how each one is calculated and how to build a simple bill calendar.',
    builtFrom: [
      { label: 'Guides to 12 bill categories', href: '/categories' },
      { label: 'Billing glossary', href: '/glossary' },
    ],
  },
  {
    title: 'The Real Cost of Renting Your First Apartment',
    summary: 'Utility setup, deposits, internet and phone, renter’s insurance and the monthly costs that come with a lease.',
    builtFrom: [
      { label: 'Housing costs guide', href: '/categories/housing' },
      { label: 'Internet and phone guide', href: '/categories/internet-phone' },
      { label: 'Insurance guide', href: '/categories/insurance' },
    ],
  },
  {
    title: 'Household Expenses Beyond the Rent',
    summary: 'Utilities, insurance, transportation and subscriptions: planning for the full monthly cost of a home.',
    builtFrom: [
      { label: 'Housing costs guide', href: '/categories/housing' },
      { label: 'Transportation guide', href: '/categories/transportation' },
      { label: 'Subscription audit guide', href: '/learn/subscription-audit-guide' },
    ],
  },
  {
    title: 'Understanding Water and Sewer Charges',
    summary: 'Usage units, fixed fees, sewer charges, estimated reads and why water bills change.',
    builtFrom: [
      { label: 'Water, sewer and waste guide', href: '/categories/water-sewer' },
      { label: 'Why water bills keep rising', href: '/learn/why-water-bills-keep-rising' },
      { label: 'Water bills video', href: '/videos/why-water-bills-rise' },
    ],
  },
  {
    title: 'Internet and Phone Costs',
    summary: 'Promotional rates, equipment fees, contracts and how to compare plans for what a household actually uses.',
    builtFrom: [
      { label: 'Internet and phone guide', href: '/categories/internet-phone' },
      { label: 'Subscription audit guide', href: '/learn/subscription-audit-guide' },
    ],
  },
  {
    title: 'Preparing for Winter Utility Expenses',
    summary: 'How heating season changes bills, budget billing, fuel types and steps to take before the first cold-weather bill.',
    builtFrom: [
      { label: 'Heating, cooling and fuel guide', href: '/categories/heating-cooling' },
      { label: 'Leaving oil heat', href: '/learn/leaving-oil-heat-options' },
      { label: 'Heating video', href: '/videos/leaving-oil-heat' },
    ],
  },
  {
    title: 'Understanding Utility Assistance',
    summary: 'The kinds of help that exist, such as energy assistance, payment arrangements and protections, and what to prepare before applying.',
    builtFrom: [{ label: 'Utility-bill guides for every state', href: '/states' }],
  },
  {
    title: 'Managing the Costs of Independent Living',
    summary: 'A first look at every recurring household bill, due dates, autopay and avoiding late and reconnection fees.',
    builtFrom: [
      { label: 'Guides to 12 bill categories', href: '/categories' },
      { label: 'Banking and debt guide', href: '/categories/banking-debt' },
    ],
  },
]

export const workshopFormat = [
  { title: 'Length', body: '60 to 90 minutes, including time for questions.' },
  { title: 'Delivery', body: 'Live virtual sessions on your video platform or ours. In-person delivery depends on location and scheduling.' },
  { title: 'Exercises', body: 'Participants work with fictional sample bills, never their own account details.' },
  { title: 'Materials', body: 'A digital handout with the key terms, a worksheet and links to free Billix guides. Spanish-language versions are available on request.' },
  { title: 'Feedback', body: 'A short participant feedback form, summarized for your organization.' },
  { title: 'Group size', body: 'Set with you in advance so there is time for questions.' },
]

// ---------------------------------------------------------------- curriculum licensing

export const licenseComponents = [
  { title: 'Digital curriculum', body: 'Lesson plans organized into modules on household bills, recurring expenses and assistance.' },
  { title: 'Facilitator guides', body: 'Talking points, timing, discussion questions and answer keys for each lesson.' },
  { title: 'Participant workbooks', body: 'Worksheets and reference pages participants keep.' },
  { title: 'Sample household bills', body: 'Fictional, annotated bills for electricity, gas, water and internet.' },
  { title: 'Educational videos', body: 'Short Billix explainer videos for use in sessions.' },
  { title: 'Presentation slides', body: 'Slide decks that follow each lesson plan.' },
  { title: 'Practical activities', body: 'Bill-reading, budgeting and role-play exercises.' },
  { title: 'Assessments', body: 'Pre- and post-program knowledge checks with an answer guide.' },
  { title: 'Localized resources', body: 'Supplements for your state’s utilities, assistance programs and protections.' },
  { title: 'Facilitator orientation', body: 'A live session to prepare your staff to teach the material.' },
  { title: 'Content updates', body: 'Revisions when rates, programs or rules change during the license term.' },
]

export const deliveryModels = [
  { title: 'Organization-led', body: 'Your staff teach the licensed material in your own programs.' },
  { title: 'Billix-led', body: 'Billix delivers the sessions for you, online or in person.' },
  { title: 'Hybrid', body: 'Billix delivers some sessions and your staff deliver others.' },
  { title: 'Train-the-facilitator', body: 'Billix prepares your facilitators, then supports them as they teach.' },
]

// ---------------------------------------------------------------- sponsored programs

export const sponsorSteps = [
  { title: 'A sponsor supports the initiative', body: 'A financial institution, utility, foundation or company funds a household financial education program.' },
  { title: 'A community organization connects participants', body: 'A nonprofit, school, housing provider or workforce program invites the people it serves.' },
  { title: 'Billix develops and delivers', body: 'Billix prepares and delivers the agreed education, or trains the partner’s or sponsor’s staff to deliver it.' },
  { title: 'Participants learn', body: 'Participants get practical education and materials at no cost to them.' },
  { title: 'The sponsor receives reporting', body: 'The sponsor receives the agreed program reporting: what was delivered, to how many people, and aggregate assessment results.' },
]

export const sponsorTypes = ['Banks and credit unions', 'Utility companies', 'Corporate community impact programs', 'Foundations and nonprofit partnerships', 'Community development organizations']

export const sponsorDeliverables = ['Customized community education programs', 'Workshops', 'Digital participant materials', 'Participant assessments', 'Aggregate program reporting', 'Sponsor acknowledgment, subject to agreement']

// ---------------------------------------------------------------- technology

export type CapabilityStatus = 'available' | 'demo' | 'pilot' | 'in-development' | 'proposed'

export const statusLabels: Record<CapabilityStatus, { label: string; meaning: string }> = {
  available: { label: 'Available', meaning: 'Live and usable today.' },
  demo: { label: 'Demonstration available', meaning: 'Can be shown in a demonstration; not in production use.' },
  pilot: { label: 'Pilot opportunity', meaning: 'Ready to scope with a pilot partner.' },
  'in-development': { label: 'In development', meaning: 'Being built; not available for use with real applicants or data.' },
  proposed: { label: 'Proposed capability', meaning: 'Planned or designed; not built yet.' },
}

export interface Capability {
  name: string
  status: CapabilityStatus
  body: string
  note?: string
  link?: { label: string; href: string }
}

export const capabilities: Capability[] = [
  {
    name: 'Household assistance navigation',
    status: 'available',
    body: 'Plain-language guides for every state and D.C. that explain utility bills and point households to assistance programs and consumer protections.',
    note: 'Available as public educational content on this website.',
    link: { label: 'Browse the state guides', href: '/states' },
  },
  {
    name: 'Application intake',
    status: 'in-development',
    body: 'A mobile-first application that asks screening questions and guides each household to the programs it may qualify for, in the order a program requires.',
    note: 'Not available for use with real applicants.',
  },
  {
    name: 'Document organization',
    status: 'proposed',
    body: 'Would check that each uploaded document is readable and complete, and assemble a review-ready file.',
  },
  {
    name: 'Workflow management and staff review assistance',
    status: 'proposed',
    body: 'Would give caseworkers a review queue showing what is complete, what is missing and what needs attention. Caseworkers would make every eligibility determination.',
  },
  {
    name: 'Pledge and hold tracking',
    status: 'proposed',
    body: 'Would follow an approved assistance pledge to a confirmed hold on the utility account and flag approvals that stall.',
  },
  {
    name: 'Program reporting',
    status: 'proposed',
    body: 'Would report aggregate counts of applications, processing times and outcomes for program managers and funders.',
  },
  {
    name: 'AI-supported administrative tasks',
    status: 'proposed',
    body: 'Would draft routine correspondence and summarize case notes for staff to review and edit. No automated eligibility decisions.',
  },
]

export const technologyPrinciples = [
  { title: 'We don’t hold funds', body: 'Assistance flows from the program to the utility as it does today. Billix is never in the money path.' },
  { title: 'We’re not the system of record', body: 'Your program keeps its own records. Billix works alongside the systems you already use.' },
  { title: 'We don’t decide eligibility', body: 'Software can organize and check information. A caseworker makes every determination.' },
]

export const programChallenges = ['Manual application processes', 'Repetitive document collection', 'Difficulty organizing assistance inquiries', 'Staff administrative workloads', 'Fragmented information across systems', 'Program reporting requirements']

// ---------------------------------------------------------------- method, process, problems

export const engagementSteps = [
  { title: 'Discuss your needs', body: 'A short call about your participants, your current programs and what you want people to learn.' },
  { title: 'Select a program or solution', body: 'We recommend a workshop, the readiness pilot, licensed curriculum or a sponsored program, and explain what each includes.' },
  { title: 'Customize the engagement', body: 'We adapt topics, examples and resources to your location, audience, schedule and delivery format, then send a written proposal.' },
  { title: 'Deliver the agreed services', body: 'Billix delivers the sessions or prepares your staff, with participant materials ready ahead of time.' },
  { title: 'Assess and report', body: 'Where included, participants complete assessments and feedback, and you receive a summary report.' },
]

export const methodology = [
  { title: 'Understand participant needs', body: 'Start from who participants are and which bills they’re facing now or soon.' },
  { title: 'Introduce practical concepts', body: 'Cover the household costs that matter most to that group, one at a time.' },
  { title: 'Explain billing terminology', body: 'Define the words on real bill layouts, such as billing period, kilowatt-hour, customer charge and estimated read.' },
  { title: 'Demonstrate realistic examples', body: 'Walk through fictional but realistic bills and household budgets.' },
  { title: 'Apply knowledge through exercises', body: 'Participants read sample bills, plan expenses and practice a call to a provider.' },
  { title: 'Assess understanding', body: 'Short knowledge checks before and after show what participants learned.' },
  { title: 'Provide practical action steps', body: 'Each participant leaves with a plan and the resources to act on it.' },
]

export const realLifeSituations = ['Receiving a first utility bill', 'Understanding billing charges', 'Managing recurring expenses', 'Recognizing potential billing errors', 'Preparing for independent living', 'Identifying assistance resources', 'Communicating with service providers']

export const householdChallenges = [
  'Understanding complex utility bills',
  'Preparing for independent living',
  'Managing recurring household expenses',
  'Understanding billing charges and fees',
  'Navigating utility assistance resources',
  'Planning for the full cost of housing',
  'Communicating effectively with service providers',
]

export const valueForOrganizations = [
  { title: 'Supplement existing programs', body: 'Add household bill education to financial coaching, housing counseling or job training without replacing what works.' },
  { title: 'Save curriculum development time', body: 'Use researched, ready-to-teach material instead of building a specialized module from scratch.' },
  { title: 'Practical, accessible materials', body: 'Plain-language handouts, sample bills and worksheets, with Spanish versions on request.' },
  { title: 'Customized to your community', body: 'Local utilities, state assistance programs and examples that fit your participants.' },
  { title: 'Feedback and assessment', body: 'Participant feedback and knowledge checks before and after, reported in aggregate.' },
  { title: 'Support for community initiatives', body: 'Programs that sponsors can fund and community partners can host.' },
]

export const differentiators = [
  { title: 'Focused on everyday household expenses', body: 'Billix teaches the bills people pay every month, such as electricity, gas, water, sewer, trash, internet and phone, which general financial literacy courses often cover only briefly.' },
  { title: 'Practical exercises', body: 'Participants learn by reading sample bills and planning real-world budgets, not by memorizing definitions.' },
  { title: 'Plain-language, sourced explanations', body: 'Our public guides cite primary sources such as federal agencies and utility regulators, follow published editorial standards and show when they were last reviewed.' },
  { title: 'Adaptable resources', body: 'Materials adapt to your state, your participants and the time you have.' },
  { title: 'Technology-supported learning', body: 'Calculators, interactive bill examples and short videos reinforce each lesson.' },
  { title: 'Customization for your program', body: 'Topics, examples, length, format and reporting are set with you.' },
]

// ---------------------------------------------------------------- audiences

export interface Segment {
  slug: string
  name: string
  metaTitle: string
  description: string
  headline: string
  lede: string
  audiences: string[]
  challenges: string[]
  help: string[]
  services: Offering['id'][]
  example: { title: string; steps: string[] }
  objectives: string[]
  faqs: Faq[]
  cta: Cta
  secondary?: Cta
}

export const segments: Segment[] = [
  {
    slug: 'financial-institutions',
    name: 'Banks and Credit Unions',
    metaTitle: 'Household Financial Education for Banks and Credit Unions',
    description: 'Household financial education for community banks and credit unions: bill literacy workshops, sponsored community programs and supplemental curriculum.',
    headline: 'Practical household financial education for the communities your institution serves.',
    lede: 'Billix gives financial education and community development teams a ready way to teach what many curricula cover only briefly: the electric, gas, water, internet and phone bills that arrive every month.',
    audiences: ['Community and regional banks', 'Credit unions', 'Financial education teams', 'Community development departments', 'Community impact and foundation teams'],
    challenges: [
      'Financial education programs often focus on budgeting, credit and savings, with little time on reading the bills that shape a monthly budget.',
      'Staff have limited time to build and update specialized curriculum.',
      'Community partners want programs that are practical and relevant to their participants.',
      'Sponsors need clear documentation of what was delivered and to whom.',
    ],
    help: [
      'Supplemental lessons on household bills that fit alongside your existing financial education.',
      'Sponsored workshops or readiness programs delivered with a community partner you choose.',
      'Material your employees can present after a facilitator orientation.',
      'Aggregate participation and assessment reporting for your records.',
    ],
    services: ['sponsored-programs', 'financial-readiness-pilot', 'workshops', 'curriculum-licensing'],
    example: {
      title: 'Example: a sponsored readiness program with a community partner',
      steps: [
        'Your institution sponsors a Household Financial Readiness Pilot for the clients of a nonprofit partner.',
        'The partner invites up to 25 participants and hosts two sessions.',
        'Billix delivers the sessions, or prepares your employees to co-present.',
        'Participants complete assessments before and after the program.',
        'Your team receives an aggregate summary report.',
      ],
    },
    objectives: ['Read the main sections of a utility bill', 'Separate usage charges from fixed charges and fees', 'Build a basic monthly household expense plan', 'Know where to look for bill assistance and payment arrangements'],
    faqs: [
      { q: 'Does sponsoring a Billix program qualify for Community Reinvestment Act consideration?', a: 'Billix can’t determine that. Whether an activity receives CRA consideration depends on your regulator, your assessment area and how the activity is structured, so evaluate it with your compliance team. Billix documents what was delivered (dates, topics, participation and aggregate assessment results) to support your own records.' },
      { q: 'Can our employees teach the material?', a: 'Yes. Through curriculum licensing or a train-the-facilitator arrangement, your employees can present Billix lessons after a facilitator orientation.' },
      { q: 'Can materials carry our institution’s name?', a: 'Sponsor acknowledgment and co-branding are possible and are set in the written agreement.' },
      { q: 'Does Billix promote financial products to participants?', a: 'No. Billix programs are educational. They don’t recommend specific financial products, providers or lenders.' },
    ],
    cta: { label: 'Discuss a program for your institution', service: 'sponsored-programs', request: 'consultation', type: 'bank-credit-union' },
    secondary: { label: 'Request pilot information', service: 'financial-readiness-pilot', request: 'information', type: 'bank-credit-union' },
  },
  {
    slug: 'housing',
    name: 'Housing Organizations',
    metaTitle: 'Household Expense Education for Housing Organizations',
    description: 'Help renters and homebuyers plan for costs beyond rent or a mortgage: utility setup, recurring bills and budgeting, for housing counselors and authorities.',
    headline: 'Prepare renters and homebuyers for the costs beyond the rent or mortgage.',
    lede: 'Billix helps housing counselors, housing authorities and homebuyer education programs cover utility setup, recurring bills and household budgeting in practical, plain-language sessions.',
    audiences: ['Housing counseling agencies', 'Housing authorities', 'Rental education programs', 'Homebuyer education providers', 'Affordable housing organizations', 'Housing stability programs'],
    challenges: [
      'First-time renters and buyers often plan for rent or a mortgage payment, but not for utilities, deposits, internet and other recurring costs.',
      'Utility setup, transfers and deposits can be confusing at move-in.',
      'Residents may not know how to read a bill or what to do when one is higher than expected.',
      'Counselors have limited session time for topics outside the core curriculum.',
    ],
    help: [
      'A module on the full cost of housing that complements renter and homebuyer education.',
      'Practical guidance on setting up, transferring and reading utility accounts.',
      'Localized guides to utility assistance and payment programs.',
      'Workshops for residents, delivered online or on site where scheduling allows.',
    ],
    services: ['workshops', 'curriculum-licensing', 'financial-readiness-pilot'],
    example: {
      title: 'Example: “Household Expenses Beyond the Rent” in a first-time renter course',
      steps: [
        'Add a 60 to 90 minute Billix session to your renter or homebuyer course.',
        'Participants work through a fictional move-in budget and sample bills.',
        'Each participant leaves with a household expense planning worksheet.',
        'Your program receives attendance and a summary of participant feedback.',
      ],
    },
    objectives: ['List the recurring costs of a home beyond rent or a mortgage payment', 'Understand utility deposits, transfers and setup steps', 'Read a utility bill and spot common errors', 'Find assistance and payment arrangement options'],
    faqs: [
      { q: 'Can a Billix module fit into our existing counseling curriculum?', a: 'Billix lessons are designed as a supplement. Whether a module counts toward a certification or required hours depends on your program’s rules and funders, and we work within those requirements.' },
      { q: 'Can sessions be held on site at a property?', a: 'In-person delivery depends on location and scheduling. Live virtual sessions work anywhere, and your staff can also present licensed material.' },
      { q: 'Do you cover state-specific assistance programs?', a: 'Yes. Resource guides are localized to your state and utilities, starting from Billix’s published state utility-bill guides.' },
    ],
    cta: { label: 'Request a workshop for residents', service: 'workshops', request: 'proposal', type: 'housing' },
    secondary: { label: 'Discuss licensing options', service: 'curriculum-licensing', request: 'consultation', type: 'housing' },
  },
  {
    slug: 'workforce-development',
    name: 'Workforce Development',
    metaTitle: 'Financial Readiness Education for Workforce Development Programs',
    description: 'Financial readiness for workforce boards, job training and youth employment programs: the household bills that come with a first paycheck.',
    headline: 'Financial readiness for people starting a new job or a new home.',
    lede: 'Billix helps workforce boards, job training programs and youth employment programs prepare participants for the recurring expenses that come with a new paycheck and independent living.',
    audiences: ['Workforce development boards', 'Job training organizations', 'Career readiness programs', 'Youth employment programs', 'Independent living programs'],
    challenges: [
      'Participants moving into employment may be taking on rent, utilities and phone bills for the first time.',
      'A missed bill or a shutoff notice adds stress during the first months of a new job.',
      'Programs need short, practical modules that fit around training schedules.',
      'Funders and boards ask for documented participation and learning.',
    ],
    help: [
      'Short modules on reading bills, planning recurring expenses and avoiding fees.',
      'A two-session readiness program that fits inside an existing training cohort.',
      'Supportive services education: where to find utility and payment assistance.',
      'Assessments before and after, with aggregate reporting.',
    ],
    services: ['financial-readiness-pilot', 'workshops', 'curriculum-licensing'],
    example: {
      title: 'Example: two readiness sessions inside a training cohort',
      steps: [
        'Billix delivers Session One early in the cohort and Session Two two weeks later.',
        'Participants build a household expense plan around an expected first paycheck.',
        'Assessments before and after measure changes in knowledge.',
        'Your program receives a summary report for its records and funders.',
      ],
    },
    objectives: ['Plan monthly expenses around a new paycheck', 'Understand common household bills and due dates', 'Avoid unnecessary late fees and reconnection charges', 'Identify supportive services and assistance resources'],
    faqs: [
      { q: 'Can the program be delivered to youth cohorts?', a: 'Yes. Examples and exercises can be adapted for young adults entering a first job or a first apartment.' },
      { q: 'How long are the sessions?', a: 'Sessions typically run 60 to 90 minutes, and length can be adjusted to fit your training schedule.' },
      { q: 'Can it be offered to remote participants?', a: 'Yes. Live virtual delivery works for remote and hybrid cohorts.' },
    ],
    cta: { label: 'Request pilot information', service: 'financial-readiness-pilot', request: 'information', type: 'workforce' },
    secondary: { label: 'Request a workshop', service: 'workshops', request: 'proposal', type: 'workforce' },
  },
  {
    slug: 'nonprofits',
    name: 'Nonprofit Organizations',
    metaTitle: 'Household Financial Education for Nonprofits',
    description: 'Practical education on household bills, affordability and assistance for community action agencies, financial empowerment and family-serving nonprofits.',
    headline: 'Household expense education to add to the services you already provide.',
    lede: 'Billix works with community action agencies, financial empowerment nonprofits and family-serving organizations to deliver practical lessons on bills, affordability and assistance resources.',
    audiences: ['Community action agencies', 'Financial empowerment nonprofits', 'Community development organizations', 'Family support organizations', 'Youth development organizations', 'Social service providers'],
    challenges: [
      'Clients ask about high bills, shutoff notices and payment arrangements, and staff may not have materials ready.',
      'Building specialized curriculum takes staff time many nonprofits don’t have.',
      'Materials need to work for people with different reading levels and backgrounds.',
      'Funders ask for evidence of participation and learning.',
    ],
    help: [
      'Community workshops your clients can attend online or at your site.',
      'Plain-language participant materials, with Spanish versions on request.',
      'Utility assistance resource navigation localized to your state.',
      'Sponsored programs funded by a bank, credit union, utility or foundation.',
    ],
    services: ['workshops', 'sponsored-programs', 'financial-readiness-pilot', 'curriculum-licensing'],
    example: {
      title: 'Example: a winter utility workshop series',
      steps: [
        'Host “Preparing for Winter Utility Expenses” before heating season.',
        'Follow with “Understanding Utility Assistance” as local application periods open.',
        'Participants receive a guide to local and state assistance programs.',
        'Your team receives attendance and feedback results for funder reports.',
      ],
    },
    objectives: ['Recognize the sections of a heating or electric bill', 'Understand how winter usage affects bills', 'Know which assistance programs to contact and what to prepare', 'Practice a call to a utility about a payment arrangement'],
    faqs: [
      { q: 'We already teach financial literacy. Will this duplicate it?', a: 'Billix focuses on household bills and recurring costs, which most general curricula cover only briefly. It’s designed to supplement what you already teach.' },
      { q: 'Can a sponsor pay for our program?', a: 'Yes. A bank, credit union, utility or foundation can fund a program for the people you serve. See sponsored community programs.' },
      { q: 'Is Billix a utility assistance agency?', a: 'No. Billix doesn’t determine eligibility or distribute assistance. It teaches people about the programs that exist and how to prepare to apply.' },
    ],
    cta: { label: 'Request a workshop', service: 'workshops', request: 'proposal', type: 'nonprofit' },
    secondary: { label: 'Explore sponsorship', service: 'sponsored-programs', request: 'information', type: 'nonprofit' },
  },
  {
    slug: 'government-utilities',
    name: 'Government and Utilities',
    metaTitle: 'Bill Literacy and Affordability Education for Government Agencies and Utilities',
    description: 'Bill literacy education, assistance navigation and technology pilots for municipalities, state and county agencies, public utilities and assistance programs.',
    headline: 'Consumer education that helps residents understand their bills and the help available.',
    lede: 'Billix supports municipalities, state and county agencies, public utilities and assistance programs with bill literacy materials, community education and conversations about technology pilots.',
    audiences: ['Municipalities', 'County agencies', 'State agencies', 'Public utilities', 'Utility assistance programs', 'Community affordability initiatives'],
    challenges: [
      'Residents contact customer service and assistance offices with questions a clear explanation could answer.',
      'Rate changes and new charges need plain-language explanation.',
      'Eligible households may not know an assistance program exists or how to apply.',
      'Assistance programs handle intake and document collection with limited staff.',
    ],
    help: [
      'Bill literacy workshops and handouts for residents.',
      'Plain-language explainers on charges, rates and billing terms.',
      'Assistance navigation content localized to your programs.',
      'Scoping of technology pilots for intake and document workflows, where there is a fit.',
    ],
    services: ['workshops', 'curriculum-licensing', 'sponsored-programs', 'utility-assistance'],
    example: {
      title: 'Example: a resident education series for a municipal utility',
      steps: [
        'Billix and your team identify the bill questions residents ask most.',
        'Billix prepares a workshop and handout around your bill layout, using sample data.',
        'Sessions are offered online and at community locations.',
        'You receive attendance, feedback and the questions residents raised.',
      ],
    },
    objectives: ['Read the utility’s bill and identify each charge', 'Understand how usage and rates combine into a bill', 'Know how to request a payment arrangement or report a billing error', 'Find the assistance programs available locally'],
    faqs: [
      { q: 'Can Billix respond to an RFP or RFQ?', a: 'Yes. Billix can respond to solicitations for consumer education and outreach services. Send the solicitation details and due date through the inquiry form.' },
      { q: 'Can materials use our own bill layout?', a: 'Yes, with your permission. Materials are built around your bill layout using sample data, never customer data.' },
      { q: 'Is the technology ready to process applications?', a: 'No. Assistance navigation content is available today, application intake is in development, and other workflow tools are proposed capabilities. Billix discusses a technology pilot only after the scope has been verified with you.' },
    ],
    cta: { label: 'Discuss consumer education', service: 'workshops', request: 'consultation', type: 'government' },
    secondary: { label: 'Discuss a technology pilot', service: 'utility-assistance', request: 'consultation', type: 'government' },
  },
  {
    slug: 'education',
    name: 'Educational Institutions',
    metaTitle: 'Applied Financial Literacy for Colleges, Schools and Adult Education',
    description: 'Applied financial literacy for community colleges, universities, school districts and adult education: the household expenses of independent living.',
    headline: 'Prepare students for the bills that come with independent living.',
    lede: 'Billix helps community colleges, universities, school districts and adult education programs teach applied financial literacy through the household expenses students are about to face.',
    audiences: ['Community colleges', 'Universities', 'School districts', 'Adult education programs', 'Student support services', 'Career readiness programs'],
    challenges: [
      'Students moving into a first apartment may be seeing a utility bill for the first time.',
      'Financial literacy courses often spend more time on credit, savings and investing than on monthly household bills.',
      'Instructors need ready-to-teach materials with clear objectives and assessments.',
      'Material has to work online and in the classroom.',
    ],
    help: [
      'Lessons and workshops on reading bills, setting up services and planning expenses.',
      'Instructor-ready materials with objectives, activities and assessments.',
      'Short videos and sample bills for classroom use.',
      'Spanish-language materials on request.',
    ],
    services: ['curriculum-licensing', 'workshops', 'financial-readiness-pilot'],
    example: {
      title: 'Example: an independent-living module in a student success course',
      steps: [
        'Instructors teach two Billix lessons using the facilitator guide and slides.',
        'Students complete a sample-bill activity and a first-apartment budget.',
        'A short assessment checks understanding before and after.',
        'Billix provides a summary of aggregate results.',
      ],
    },
    objectives: ['Read electricity, gas, water and internet bills', 'Compare the full monthly cost of different housing options', 'Plan for deposits, setup fees and recurring bills', 'Know where to find help with a bill'],
    faqs: [
      { q: 'Do students need accounts or logins?', a: 'No. Lessons are taught by an instructor or by Billix, and materials are provided as files. Students don’t create accounts.' },
      { q: 'Can the material align with our course outcomes?', a: 'Yes. Objectives and assessments can be adapted to your course or program outcomes.' },
      { q: 'Is the material available in Spanish?', a: 'Spanish-language versions are available on request.' },
    ],
    cta: { label: 'Discuss curriculum for your program', service: 'curriculum-licensing', request: 'consultation', type: 'education' },
    secondary: { label: 'Request a workshop', service: 'workshops', request: 'proposal', type: 'education' },
  },
]

export const getSegment = (slug: string) => segments.find((s) => s.slug === slug)

/** "Organizations we serve": the eight audiences named on the homepage, each linked to its page. */
export const audiencesServed = [
  { label: 'Banks and credit unions', href: '/organizations/financial-institutions' },
  { label: 'Nonprofits', href: '/organizations/nonprofits' },
  { label: 'Housing counseling agencies', href: '/organizations/housing' },
  { label: 'Housing authorities', href: '/organizations/housing' },
  { label: 'Workforce development organizations', href: '/organizations/workforce-development' },
  { label: 'Colleges and educational institutions', href: '/organizations/education' },
  { label: 'Municipal and government agencies', href: '/organizations/government-utilities' },
  { label: 'Utility providers', href: '/organizations/government-utilities' },
]

// ---------------------------------------------------------------- FAQ and resources

export const organizationFaqs: Faq[] = [
  { q: 'Who can work with Billix?', a: 'Banks and credit unions, nonprofits, housing organizations, workforce development programs, schools and colleges, government agencies, utilities and corporate sponsors. If your organization serves households that manage recurring bills, we’d be glad to talk.' },
  { q: 'Can programs be delivered virtually?', a: 'Yes. Sessions can be delivered live by video conference. In-person delivery depends on location and scheduling and is agreed during planning.' },
  { q: 'Can educational materials be customized?', a: 'Yes. Topics, examples, local utilities, state assistance programs, session length and delivery format can be adapted. Co-branding is set in the written agreement.' },
  { q: 'Can Billix supplement our existing financial literacy program?', a: 'That’s what it’s designed for. Billix focuses on household bills and recurring living costs, so it adds to budgeting, credit and savings education rather than replacing it.' },
  { q: 'Does Billix provide participant assessments?', a: 'Yes. Programs can include knowledge checks before and after and a participant feedback survey. Results are reported to your organization in aggregate, without participant names.' },
  { q: 'Can organizations license the curriculum?', a: 'Yes. Organizations can license Billix lessons, facilitator guides, workbooks and related materials. Scope, customization, support and terms are set in each written agreement.' },
  { q: 'Can financial institutions sponsor community programs?', a: 'Yes. A bank, credit union or other sponsor can fund education that Billix delivers with a community partner. Sponsors should evaluate any regulatory or funding treatment, such as Community Reinvestment Act consideration, independently.' },
  { q: 'How much do programs cost?', a: 'Pricing depends on the program, the number of participants, delivery format and customization. Request a proposal and we’ll send a written proposal with itemized pricing.' },
  { q: 'How can an organization request a proposal?', a: 'Use the inquiry form and choose “A written proposal”. We reply within two business days to schedule a short conversation, then send the proposal.' },
  { q: 'What happens after we submit an inquiry?', a: 'You’ll see a reference number right away. A member of the Billix team replies by email within two business days to set up a conversation about your goals, participants and timeline.' },
]

export interface Resource {
  id: string
  title: string
  description: string
  href: string
  pages: number
  label?: string
}

const dl = (file: string) => `/downloads/organizations/${file}`

export const resources: Resource[] = [
  { id: 'capability-statement', title: 'Billix Capability Statement', description: 'Company overview, core competencies, educational services, technology status, organizations served and how to work with Billix.', href: dl('billix-capability-statement.pdf'), pages: 2 },
  { id: 'pilot-overview', title: 'Household Financial Readiness Pilot overview', description: 'Program structure, both sessions, learning objectives, deliverables and customization options.', href: dl('billix-financial-readiness-pilot.pdf'), pages: 2 },
  { id: 'services-overview', title: 'Educational Services Overview', description: 'Workshops, the readiness program, curriculum licensing, sponsored programs, staff training and our educational approach.', href: dl('billix-educational-services-overview.pdf'), pages: 2 },
  { id: 'sample-lesson', title: 'Sample lesson: Understanding Your Electric Bill', description: 'A complete lesson with objectives, key terms, an illustrative bill, a guided activity, an exercise, a knowledge check and an answer guide.', href: dl('billix-sample-lesson-electric-bill.pdf'), pages: 8 },
  { id: 'expense-worksheet', title: 'Household Expense Planning Worksheet', description: 'The print-friendly worksheet participants use to plan rent, utilities, internet, phone and other recurring costs.', href: dl('billix-household-expense-worksheet.pdf'), pages: 2 },
  { id: 'sample-outcomes-report', title: 'Sample program outcomes report', description: 'The reporting format organizations receive: participation, learning objectives, assessment method, knowledge change, feedback and limitations.', href: dl('billix-sample-outcomes-report.pdf'), pages: 3, label: 'Illustrative Sample — Not Actual Client Results' },
]

// ---------------------------------------------------------------- company facts (verified by the founders)
// The founders prefer not to be named on the site, so there is no leadership list.

export const company = {
  legalName: 'Billix LLC',
  founded: 'July 2024',
  foundedIso: '2024-07',
  location: 'Michigan',
  description: 'a privately owned, founder-led company based in Michigan',
  positioning: 'Billix helps individuals, families and organizations better understand, manage and afford the essential costs of everyday living through practical financial education and technology.',
  institutional: 'Billix helps organizations deliver practical household financial education, improve access to affordability resources and support stronger household financial outcomes.',
  responseTime: 'within two business days',
}
