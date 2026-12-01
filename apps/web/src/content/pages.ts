import type { ArticleSection } from './types'
import type { AliceMood } from '@/components/brand/alice'

/**
 * Company and help pages rendered by app/[page]. Nothing here may invent people,
 * partners, customers, awards or numbers: Billix never overstates its history, clients or results.
 */
export interface InfoPage {
  slug: string
  eyebrow: string
  title: string
  lede: string
  description: string
  mood?: AliceMood
  sections: ArticleSection[]
  cta?: { label: string; href: string }
}

export const infoPages: InfoPage[] = [
  {
    slug: 'mission',
    eyebrow: 'Our mission',
    title: 'Practical education. Informed decisions. Stronger households.',
    lede: 'Billix helps individuals, families and organizations better understand, manage and afford the essential costs of everyday living through practical financial education and technology.',
    description: 'The Billix mission: help households and the organizations that serve them understand, manage and afford the essential costs of everyday living.',
    mood: 'relieved',
    sections: [
      { id: 'mission', heading: 'Our mission', blocks: [
        { type: 'p', text: 'Billix helps individuals, families and organizations better understand, manage and afford the essential costs of everyday living through practical financial education and technology.' },
        { type: 'p', text: 'For organizations, that means helping them deliver practical household financial education, improve access to affordability resources and support stronger household financial outcomes. See [programs for organizations](/organizations).' },
      ] },
      { id: 'principles', heading: 'What we believe', blocks: [
        { type: 'list', items: [
          '**Understanding comes first.** A bill you understand is a bill you can question, plan for and compare.',
          '**Trust is earned with sources.** Every factual claim should be checkable.',
          '**No one should need a finance degree** to read a utility bill.',
          '**Education, not pressure.** We explain options; we don’t push products or providers.',
        ] },
      ] },
      { id: 'how', heading: 'How we pursue it', blocks: [
        { type: 'list', items: [
          '**Free public education:** guides, calculators and videos anyone can use, with no sign-up.',
          '**Programs for organizations:** workshops, the Household Financial Readiness Pilot, curriculum licensing and sponsored community programs.',
          '**Technology:** tools that support household affordability programs, labeled honestly by what is available today.',
        ] },
      ] },
    ],
    cta: { label: 'About Billix', href: '/about' },
  },
  {
    slug: 'editorial-standards',
    eyebrow: 'Editorial standards',
    title: 'How we research, write and correct',
    lede: 'Billix publishes educational information about household bills. These are the rules every guide, update, video and calculator follows.',
    description: 'Billix editorial standards: sourcing, dates, geography, corrections and independence.',
    mood: 'determined',
    sections: [
      { id: 'sources', heading: 'Sources', blocks: [
        { type: 'p', text: 'We rely on primary and authoritative sources: federal and state agencies (such as the EIA, EPA, BLS, CFPB, FTC and FCC), utility regulators, laws and regulations, and peer-reviewed research. Each source is linked at the bottom of the page with the date we checked it.' },
        { type: 'p', text: 'When a study is funded by or tied to an advocacy group or industry, we say so.' },
      ] },
      { id: 'numbers', heading: 'Numbers, dates and places', blocks: [
        { type: 'list', items: [
          'Every article shows its publication date and last review date.',
          'Every update says what period the data covers and where it applies.',
          'We don’t invent rates, prices, rebates, laws or savings. If we can’t verify a number, we leave it out.',
          'Calculators show their formulas, units and assumptions, and never fill in a rate for you.',
        ] },
      ] },
      { id: 'advice', heading: 'Education, not advice', blocks: [
        { type: 'p', text: 'Billix content is general education. It isn’t financial, legal, tax or medical advice, and it can’t account for your specific contract, provider or state rules.' },
      ] },
      { id: 'ai', heading: 'AI and Alice', blocks: [
        { type: 'p', text: 'Alice is an illustrated character. Her video voice is AI-generated, and we say so in every video description. Scripts are researched and fact-checked against the sources listed. When Ask Alice launches, it will answer from verified Billix content and show its sources.' },
      ] },
      { id: 'independence', heading: 'Independence', blocks: [
        { type: 'p', text: 'We don’t accept payment to cover or rank providers. If we ever use affiliate links or sponsorships, we’ll label them clearly and describe them in our [affiliate disclosure](/legal/affiliate-disclosure).' },
      ] },
      { id: 'corrections', heading: 'Corrections', blocks: [
        { type: 'p', text: 'If you find an error, [report it](/contact?topic=correction). We review every report, fix confirmed errors promptly, and update the review date.' },
      ] },
    ],
  },
  {
    slug: 'press',
    eyebrow: 'Press & media',
    title: 'Press and media kit',
    lede: 'Writing about household bills or Billix? We’re happy to help.',
    description: 'Billix press contact and brand assets.',
    sections: [
      { id: 'contact', heading: 'Press contact', blocks: [
        { type: 'p', text: 'Email [info@billixapp.com](mailto:info@billixapp.com) or use the [contact form](/contact?topic=press) and choose “Press & media”.' },
      ] },
      { id: 'kit', heading: 'Brand assets', blocks: [
        { type: 'list', items: [
          '[Billix logo (PNG)](/brand/billix-logo-transparent.png)',
          '[Alice, waving (WebP)](/alice/hd/hello-v2.webp)',
          '[Alice, explaining (WebP)](/alice/hd/explaining.webp)',
        ] },
        { type: 'p', text: 'Please don’t alter the logo or Alice’s artwork. Brand colors: cream #f4ead0, teal #2c7a72, deep teal #163f3b, gold #e3a63c, plum #8a6ba0, cash green #7fa06f.' },
      ] },
      { id: 'boiler', heading: 'About Billix (boilerplate)', blocks: [
        { type: 'p', text: 'Billix LLC is a privately owned, founder-led household financial education and utility affordability company based in Michigan, established in July 2024. It helps individuals, families and organizations understand, manage and afford the essential costs of everyday living. Its free guides and calculators cite primary sources, and its videos are narrated by the illustrated character Alice. Its programs are designed for banks, credit unions, nonprofits, housing and workforce organizations, schools and public agencies.' },
      ] },
    ],
  },
  {
    slug: 'work-with-us',
    eyebrow: 'Work with Billix',
    title: 'Work with Billix',
    lede: 'Creators, researchers, educators and organizations who care about clear bill information: we’d like to hear from you.',
    description: 'Ways to work with Billix.',
    sections: [
      { id: 'ways', heading: 'Ways to collaborate', blocks: [
        { type: 'list', items: [
          '**Organizations:** bring Billix [workshops, the readiness pilot or licensed curriculum](/organizations/programs) to the people you serve, or [sponsor a community program](/organizations/sponsored-programs).',
          '**Educators and nonprofits:** use and share our guides; ask about adapting them for your audience.',
          '**Subject experts:** help us review guides in your field.',
          '**Creators:** collaborate on explainers.',
        ] },
        { type: 'p', text: 'Organizations can [contact our team](/organizations/contact). For anything else, [get in touch](/contact?topic=partnerships) and tell us what you have in mind.' },
      ] },
    ],
  },
  {
    slug: 'partnerships',
    eyebrow: 'Partnerships',
    title: 'Partnerships',
    lede: 'We partner only where it helps people understand their bills, and we disclose every partnership.',
    description: 'Partnership principles at Billix.',
    sections: [
      { id: 'principles', heading: 'Our partnership principles', blocks: [
        { type: 'list', items: [
          'Partners never pay for coverage, rankings or favorable explanations.',
          'Any sponsored or affiliate content is clearly labeled.',
          'We don’t share personal information with partners without permission.',
        ] },
        { type: 'p', text: 'Billix lists a partnership here only after both organizations approve the announcement. Organizations interested in programs, curriculum or sponsorship can see [how we work with organizations](/organizations) or [contact our team](/organizations/contact?service=partnership).' },
      ] },
    ],
  },
  {
    slug: 'careers',
    eyebrow: 'Careers',
    title: 'Careers at Billix',
    lede: 'There are no open roles right now.',
    description: 'Careers at Billix.',
    sections: [
      { id: 'future', heading: 'Future roles', blocks: [
        { type: 'p', text: 'When we hire, roles will be posted here first. If you’re passionate about consumer education, utilities, personal finance or building trustworthy products, [introduce yourself](/contact?topic=general).' },
      ] },
    ],
  },
  {
    slug: 'help',
    eyebrow: 'Help center',
    title: 'Help center',
    lede: 'Answers about using Billix, the newsletter, orders and your data.',
    description: 'Billix help center.',
    sections: [
      { id: 'using', heading: 'Using Billix', blocks: [
        { type: 'p', text: '**Do I need an account?** No. Guides, videos and calculators are free and need no sign-up. Accounts are planned; see [My Billix](/account).' },
        { type: 'p', text: '**Can Billix look at my bill?** Not yet. We can’t review individual bills. You can [ask a general question](/community#ask), and a secure bill analyzer is on our roadmap.' },
        { type: 'p', text: '**Do your calculators save what I type?** No. They run in your browser and nothing is sent to us.' },
      ] },
      { id: 'newsletter', heading: 'Newsletter', blocks: [
        { type: 'p', text: 'Every issue of The Billix Brief has links to change your preferences or unsubscribe. Didn’t get the confirmation email? Check spam, then [sign up again](/newsletter) to get a fresh link.' },
      ] },
      { id: 'orders', heading: 'Orders', blocks: [
        { type: 'p', text: 'The Billix Shop hasn’t opened, so there are no orders yet. When it opens, order support, [shipping](/legal/shipping) and [returns](/legal/returns) details will be here.' },
      ] },
      { id: 'contact', heading: 'Still need help?', blocks: [
        { type: 'p', text: '[Contact us](/contact?topic=support). We reply within two business days.' },
      ] },
    ],
  },
]

export const getInfoPage = (slug: string) => infoPages.find((p) => p.slug === slug)
