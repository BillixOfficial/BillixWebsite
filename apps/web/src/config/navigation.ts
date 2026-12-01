import { features } from './site'

export interface NavLink {
  label: string
  href: string
  description?: string
}

export interface NavItem {
  label: string
  href: string
  children?: NavLink[]
  /** Footer link shown at the bottom of a dropdown. */
  allLink?: NavLink
}

export const primaryNav: NavItem[] = [
  { label: 'Home', href: '/' },
  {
    label: 'Learn',
    href: '/learn',
    children: [
      { label: 'Household Bill Guides', href: '/categories', description: 'Twelve bill categories, explained.' },
      { label: 'Articles & Guides', href: '/learn', description: 'Plain-English explainers, with sources.' },
      ...(features.videos ? [{ label: 'Videos with Alice', href: '/videos', description: 'Long videos and Shorts.' }] : []),
      { label: 'Bill Updates', href: '/updates', description: 'Dated changes to rates and fees.' },
      { label: 'Bills by State', href: '/states', description: 'Resources for all 50 states and D.C.' },
      { label: 'Glossary', href: '/glossary', description: 'Billing terms, A to Z.' },
      { label: 'Community Q&A', href: '/community', description: 'Ask a question or suggest a video.' },
    ],
  },
  {
    label: 'Tools & Resources',
    href: '/tools',
    children: [
      { label: 'Electricity Cost Calculator', href: '/tools/electricity-cost', description: 'Estimate a bill or one appliance.' },
      { label: 'Compare Electricity Plans', href: '/compare/electricity-plans', description: 'Two plans, your usage, side by side.' },
      { label: 'All Calculators', href: '/tools', description: 'Every tool, and what’s coming.' },
      { label: 'Ask Alice', href: '/ask-alice', description: 'Our upcoming bill assistant.' },
      { label: 'Get the App', href: '/app', description: 'Join the app waitlist.' },
      { label: 'Ask About a Bill', href: '/community#ask', description: 'Send us a question about a charge.' },
      { label: 'The Billix Brief', href: '/newsletter', description: 'Our email newsletter.' },
      { label: 'Shop', href: '/shop', description: 'Handbook, free printables and merchandise.' },
    ],
  },
  {
    label: 'For Organizations',
    href: '/organizations',
    children: [
      { label: 'Overview', href: '/organizations', description: 'How organizations work with Billix.' },
      { label: 'Educational Programs', href: '/organizations/programs', description: 'Compare every program.' },
      { label: 'Financial Readiness Pilot', href: '/organizations/financial-readiness', description: 'Our two-session introductory program.' },
      { label: 'Community Workshops', href: '/organizations/workshops', description: '60 to 90 minute sessions on bills.' },
      { label: 'Curriculum Licensing', href: '/organizations/curriculum-licensing', description: 'Materials your staff can teach.' },
      { label: 'Sponsored Programs', href: '/organizations/sponsored-programs', description: 'Fund education for your community.' },
      { label: 'Utility Assistance Solutions', href: '/organizations/utility-assistance', description: 'Technology for affordability programs.' },
      { label: 'Institutional Resources', href: '/organizations/resources', description: 'Capability statement and samples.' },
    ],
    allLink: { label: 'Request a proposal', href: '/organizations/contact?request=proposal' },
  },
  {
    label: 'About',
    href: '/about',
    children: [
      { label: 'About Billix', href: '/about' },
      { label: 'Our Mission', href: '/mission' },
      { label: 'Editorial Standards', href: '/editorial-standards' },
      { label: 'Meet Alice', href: '/meet-alice' },
      { label: 'Contact', href: '/contact' },
    ],
  },
]

/** The header's primary call to action. */
export const headerCta: NavLink = { label: 'Contact Our Team', href: '/organizations/contact' }

export const footerNav: { title: string; links: NavLink[] }[] = [
  {
    title: 'Billix',
    links: [
      { label: 'About', href: '/about' },
      { label: 'Our Mission', href: '/mission' },
      { label: 'Editorial Standards', href: '/editorial-standards' },
      { label: 'Meet Alice', href: '/meet-alice' },
      { label: 'Press', href: '/press' },
      { label: 'Work With Us', href: '/work-with-us' },
      { label: 'Careers', href: '/careers' },
      { label: 'Contact', href: '/contact' },
    ],
  },
  {
    title: 'Consumer Resources',
    links: [
      { label: 'Household Bills', href: '/categories' },
      { label: 'Calculators', href: '/tools' },
      { label: 'Educational Resources', href: '/learn' },
      ...(features.videos ? [{ label: 'Videos', href: '/videos' }] : []),
      { label: 'State Resources', href: '/states' },
      { label: 'Glossary', href: '/glossary' },
      { label: 'Ask About a Bill', href: '/community#ask' },
      { label: 'Get the App', href: '/app' },
      { label: 'Shop', href: '/shop' },
    ],
  },
  {
    title: 'Organizations',
    links: [
      { label: 'Overview', href: '/organizations' },
      { label: 'Educational Programs', href: '/organizations/programs' },
      { label: 'Financial Readiness Pilot', href: '/organizations/financial-readiness' },
      { label: 'Curriculum Licensing', href: '/organizations/curriculum-licensing' },
      { label: 'Sponsored Programs', href: '/organizations/sponsored-programs' },
      { label: 'Technology Solutions', href: '/organizations/utility-assistance' },
      { label: 'Institutional Resources', href: '/organizations/resources' },
      { label: 'Request a Proposal', href: '/organizations/contact?request=proposal' },
    ],
  },
  {
    title: 'Legal and Support',
    links: [
      { label: 'Privacy Policy', href: '/legal/privacy' },
      { label: 'Terms of Use', href: '/legal/terms' },
      { label: 'Accessibility', href: '/legal/accessibility' },
      { label: 'Cookie Settings', href: '/legal/cookies' },
      { label: 'Help Center', href: '/help' },
      { label: 'Order Support', href: '/help#orders' },
      { label: 'Partnerships', href: '/partnerships' },
    ],
  },
]

export const legalNav: NavLink[] = [
  { label: 'Privacy Policy', href: '/legal/privacy' },
  { label: 'Terms', href: '/legal/terms' },
  { label: 'Cookie Settings', href: '/legal/cookies' },
  { label: 'Affiliate Disclosure', href: '/legal/affiliate-disclosure' },
  { label: 'Accessibility', href: '/legal/accessibility' },
  { label: 'Shipping', href: '/legal/shipping' },
  { label: 'Returns', href: '/legal/returns' },
  { label: 'Digital Product Terms', href: '/legal/digital-product-terms' },
]
