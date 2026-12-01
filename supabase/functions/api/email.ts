// Branded HTML emails for the Billix api function.
//
// Pure functions (no Deno APIs), so they can be previewed outside Supabase.
// Email-safe markup only: tables, inline styles, absolute image URLs, 560px column.
// Everything that came from a visitor must go through esc() before it is placed in HTML.
//
// Look: the website's, not a template. White page, the real logo lockup (an image, because
// email apps can't load the site font), the yellow marker from the thumbnails on headlines,
// gold pill buttons like the site's, and Alice signing off subscriber emails.

export interface Brand {
  /** Absolute base URL where billix.png and alice.png are served. */
  assets: string
  /** The public website, e.g. https://billixapp.com */
  site: string
}

const C = {
  ink: '#17312e',
  muted: '#586764',
  line: '#e7e3da',
  soft: '#f5f3ee',
  teal: '#1f5f58',
  deep: '#163f3b',
  night: '#0f2e2b',
  gold: '#e3a63c',
  marker: '#f5c451',
}
const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', Helvetica, Arial, sans-serif"
// Images are cached for a week by the CDN and by mail providers. Bump this whenever
// email-assets.ts changes so every email links to the new copy.
const ASSET_VERSION = '3'
const asset = (b: Brand, name: string) => `${b.assets}/${name}?v=${ASSET_VERSION}`
const SOCIALS = [
  ['YouTube', 'https://www.youtube.com/channel/UCt9vN1jnKS5UJuqqlhlUixQ'],
  ['TikTok', 'https://www.tiktok.com/@billixhelps'],
  ['LinkedIn', 'https://www.linkedin.com/company/billix-llc'],
] as const

export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

/** Escapes visitor text and keeps their line breaks. */
const multiline = (s: string) => esc(s).replace(/\r?\n/g, '<br>')

export const formatEt = (iso: string) =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(iso)) + ' ET'

/** The yellow marker highlight from the thumbnails and the site's headings. */
const mark = (text: string) =>
  `<span style="background-color:${C.marker};border-radius:3px;padding:0 5px;-webkit-box-decoration-break:clone;box-decoration-break:clone;">${esc(text)}</span>`

const h1 = (html: string) => `<h1 style="margin:0 0 16px;font:700 28px/1.25 ${FONT};letter-spacing:-0.5px;color:${C.deep};">${html}</h1>`
const p = (html: string, extra = '') => `<p style="margin:0 0 16px;font:400 16px/1.6 ${FONT};color:${C.ink};${extra}">${html}</p>`
const small = (html: string, extra = '') => `<p style="margin:0 0 8px;font:400 13px/1.55 ${FONT};color:${C.muted};${extra}">${html}</p>`
const link = (href: string, label: string, color = C.teal) => `<a href="${esc(href)}" style="color:${color};text-decoration:underline;">${esc(label)}</a>`

export function button(href: string, label: string, tone: 'gold' | 'dark' = 'gold') {
  const bg = tone === 'gold' ? C.gold : C.deep
  const fg = tone === 'gold' ? C.night : '#ffffff'
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;"><tr><td bgcolor="${bg}" style="border-radius:999px;background:${bg};">` +
    `<a href="${esc(href)}" style="display:inline-block;padding:14px 28px;font:700 16px/1 ${FONT};color:${fg};text-decoration:none;border-radius:999px;">${esc(label)}</a>` +
    `</td></tr></table>`
}

/** Label/value rows. Values are HTML the caller has already escaped. */
function rows(items: [string, string | null | undefined][]) {
  const body = items
    .filter(([, v]) => v)
    .map(([k, v]) =>
      `<tr><td style="padding:10px 16px 10px 0;border-top:1px solid ${C.line};font:400 14px/1.45 ${FONT};color:${C.muted};vertical-align:top;width:132px;">${esc(k)}</td>` +
      `<td style="padding:10px 0;border-top:1px solid ${C.line};font:400 15px/1.45 ${FONT};color:${C.ink};vertical-align:top;">${v}</td></tr>`)
    .join('')
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border-bottom:1px solid ${C.line};margin:0 0 24px;">${body}</table>`
}

/** The visitor's message, set apart from our own text. */
const message = (text: string) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;"><tr><td style="background:${C.soft};border-radius:10px;padding:18px 20px;font:400 16px/1.6 ${FONT};color:${C.ink};">${multiline(text)}</td></tr></table>`

/** Alice's sign-off on subscriber emails. */
function signoff(b: Brand, closing: string) {
  return p(esc(closing), 'margin:28px 0 12px;') +
    `<table role="presentation" cellpadding="0" cellspacing="0"><tr>` +
    `<td style="vertical-align:middle;padding-right:14px;"><img src="${esc(asset(b, 'alice.png'))}" width="56" height="56" alt="Alice" style="display:block;border:0;width:56px;height:56px;"></td>` +
    `<td style="vertical-align:middle;"><p style="margin:0;font:700 16px/1.3 ${FONT};color:${C.deep};">Alice</p>` +
    `<p style="margin:2px 0 0;font:400 14px/1.4 ${FONT};color:${C.muted};">Your bill explainer at Billix</p></td>` +
    `</tr></table>`
}

/** The shared frame: logo, content, footer. No card, no tinted page: it should read like a letter. */
export function layout(b: Brand, o: { title: string; preheader: string; body: string; footer: string }) {
  const pad = 'padding-left:24px;padding-right:24px;'
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">` +
    `<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(o.title)}</title></head>` +
    `<body style="margin:0;padding:0;background:#ffffff;-webkit-text-size-adjust:100%;">` +
    `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${esc(o.preheader)}&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#ffffff" style="background:#ffffff;"><tr><td align="center">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">` +
    `<tr><td style="${pad}padding-top:36px;padding-bottom:28px;"><a href="${esc(b.site)}" style="text-decoration:none;">` +
    `<img src="${esc(asset(b, 'billix.png'))}" width="99" height="36" alt="Billix" style="display:block;border:0;width:99px;height:36px;"></a></td></tr>` +
    `<tr><td style="${pad}">${o.body}</td></tr>` +
    `<tr><td style="${pad}padding-top:8px;padding-bottom:40px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>` +
    `<td style="border-top:1px solid ${C.line};padding-top:20px;font:400 12px/1.65 ${FONT};color:${C.muted};">${o.footer}</td></tr></table></td></tr>` +
    `</table></td></tr></table></body></html>`
}

const company = (b: Brand) => `Billix LLC &middot; Michigan &middot; ${link(b.site, b.site.replace(/^https?:\/\//, ''), C.muted)}`

// ---------------------------------------------------------------- team alerts

const SERVICE_PHRASE: Record<string, string> = {
  workshops: 'community workshops',
  'financial-readiness-pilot': 'the Household Financial Readiness Pilot',
  'curriculum-licensing': 'licensing the curriculum',
  'sponsored-programs': 'a sponsored community program',
  'utility-assistance': 'utility assistance solutions',
  'staff-training': 'staff training',
  partnership: 'a partnership',
  other: 'something not on our list',
}
const REQUEST_PHRASE: Record<string, string> = {
  information: 'is asking about',
  consultation: 'wants a consultation call about',
  proposal: 'wants a written proposal for',
  demonstration: 'wants a demonstration of',
  materials: 'wants sample materials for',
}

export interface InquiryEmail {
  reference: string
  receivedAt: string
  serviceKey: string
  requestKey: string
  fullName: string
  jobTitle?: string | null
  organization: string
  organizationType?: string | null
  email: string
  phone?: string | null
  state?: string | null
  participants?: string | null
  timeline?: string | null
  delivery?: string | null
  availability?: string | null
  message: string
  sourcePath?: string | null
  landingPath?: string | null
  referrer?: string | null
  campaign?: string | null
}

/** One plain sentence: "Jordan Rivera, Director of Education, wants a written proposal for the pilot." */
export function inquirySummary(d: Pick<InquiryEmail, 'fullName' | 'jobTitle' | 'serviceKey' | 'requestKey'>) {
  const who = d.jobTitle ? `${d.fullName}, ${d.jobTitle},` : d.fullName
  return `${who} ${REQUEST_PHRASE[d.requestKey] ?? 'is asking about'} ${SERVICE_PHRASE[d.serviceKey] ?? 'working with Billix'}.`
}

/** Where the lead came from, as one short paragraph. */
function origin(b: Brand, d: InquiryEmail) {
  const page = (path: string) => link(b.site + path, path, C.muted)
  const parts = [
    d.sourcePath ? `Sent from ${page(d.sourcePath)}` : 'Sending page not recorded',
    d.landingPath && d.landingPath !== d.sourcePath ? `first visited ${page(d.landingPath)}` : null,
    d.referrer ? `arrived from ${esc(d.referrer)}` : null,
    d.campaign ? `campaign ${esc(d.campaign)}` : null,
  ].filter(Boolean)
  return parts.join(' &middot; ')
}

export function inquiryAlert(b: Brand, d: InquiryEmail) {
  const first = d.fullName.split(' ')[0]
  const reply = `mailto:${d.email}?subject=${encodeURIComponent(`Re: your Billix inquiry (${d.reference})`)}`
  const body =
    h1(esc(d.organization)) +
    p(esc(inquirySummary(d)), 'font-size:17px;margin-bottom:24px;') +
    message(d.message) +
    rows([
      ['Email', link(`mailto:${d.email}`, d.email)],
      ['Phone', d.phone ? link(`tel:${d.phone.replace(/[^0-9+]/g, '')}`, d.phone) : null],
      ['Type', d.organizationType ? esc(d.organizationType) : null],
      ['State', d.state ? esc(d.state) : null],
      ['Participants', d.participants ? esc(d.participants) : null],
      ['Timeline', d.timeline ? esc(d.timeline) : null],
      ['Delivery', d.delivery ? esc(d.delivery) : null],
      ['Good times to talk', d.availability ? esc(d.availability) : null],
    ]) +
    button(reply, `Reply to ${first}`, 'dark') +
    small(origin(b, d)) +
    small(`Reference ${esc(d.reference)} &middot; received ${esc(formatEt(d.receivedAt))}`, 'margin-bottom:24px;')
  return layout(b, {
    title: `New inquiry from ${d.organization}`,
    preheader: inquirySummary(d),
    body,
    footer: `From the organization inquiry form on billixapp.com. Replying to this email goes straight to ${esc(first)}.<br>` +
      `Saved in Supabase under organization_inquiries.<br>${company(b)}`,
  })
}

export interface ContactEmail {
  reference: string
  receivedAt: string
  topic: string
  name: string
  email: string
  message: string
}

export function contactAlert(b: Brand, d: ContactEmail) {
  const first = d.name.split(' ')[0]
  const body =
    h1(esc(d.name)) +
    p('Sent a message through the contact form on billixapp.com.', 'font-size:17px;margin-bottom:24px;') +
    message(d.message) +
    rows([
      ['Topic', esc(d.topic)],
      ['Email', link(`mailto:${d.email}`, d.email)],
    ]) +
    button(`mailto:${d.email}?subject=${encodeURIComponent(`Re: your message to Billix (${d.reference})`)}`, `Reply to ${first}`, 'dark') +
    small(`Reference ${esc(d.reference)} &middot; received ${esc(formatEt(d.receivedAt))}`, 'margin-bottom:24px;')
  return layout(b, {
    title: `New message from ${d.name}`,
    preheader: `${d.topic}: ${d.message.slice(0, 90)}`,
    body,
    footer: `From the contact form on billixapp.com. Replying to this email goes straight to ${esc(first)}.<br>${company(b)}`,
  })
}

// ---------------------------------------------------------------- newsletter (subscribers)

function newsletterFooter(b: Brand, links: { manage?: string; unsubscribe: string }) {
  const social = SOCIALS.map(([label, href]) => link(href, label, C.muted)).join(' &middot; ')
  return `You&rsquo;re getting this because you signed up for The Billix Brief at billixapp.com.<br>` +
    (links.manage ? `${link(links.manage, 'Manage preferences', C.muted)} &middot; ` : '') +
    `${link(links.unsubscribe, 'Unsubscribe', C.muted)}<br>${social}<br>${company(b)}`
}

export function newsletterConfirm(b: Brand, d: { email: string; confirmUrl: string; unsubscribeUrl: string; hours: number }) {
  const body =
    h1(`Confirm your ${mark('email')}`) +
    p(`Thanks for signing up for The Billix Brief. Click the button to confirm that <strong>${esc(d.email)}</strong> should get it.`) +
    button(d.confirmUrl, 'Confirm my email') +
    small('Button not working? Copy this link into your browser:') +
    small(`<a href="${esc(d.confirmUrl)}" style="color:${C.teal};word-break:break-all;">${esc(d.confirmUrl)}</a>`, 'margin-bottom:16px;') +
    small(`The link works for ${d.hours} hours. If you didn&rsquo;t sign up, ignore this email and you won&rsquo;t hear from us again.`) +
    signoff(b, 'Talk soon,')
  return layout(b, { title: 'Confirm your email for The Billix Brief', preheader: 'One click and you’re on the list.', body, footer: newsletterFooter(b, { unsubscribe: d.unsubscribeUrl }) })
}

export function newsletterWelcome(b: Brand, d: { email: string; manageUrl: string; unsubscribeUrl: string }) {
  const start = (href: string, title: string, text: string) =>
    `<tr><td style="padding:14px 0;border-top:1px solid ${C.line};">` +
    `<a href="${esc(href)}" style="font:700 16px/1.4 ${FONT};color:${C.deep};text-decoration:none;">${esc(title)} &rarr;</a>` +
    `<p style="margin:3px 0 0;font:400 15px/1.5 ${FONT};color:${C.muted};">${esc(text)}</p></td></tr>`
  const body =
    h1(`You&rsquo;re ${mark('subscribed')}`) +
    p('Thanks for confirming. I&rsquo;m Alice. I break down the bills every home pays, like electric, water and internet, in plain English: what each charge is for, why it changed, and what you can do about it.') +
    p('I always link my sources, so you can check anything I tell you.') +
    p('While you wait for the next one, here&rsquo;s where to start:', 'margin-bottom:8px;') +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border-bottom:1px solid ${C.line};margin:0 0 24px;">` +
    start(`${b.site}/categories`, 'Bill guides', 'What’s on 12 common household bills, and how to read each one.') +
    start(`${b.site}/tools`, 'Bill calculators', 'Work out what a rate change or an appliance really costs you.') +
    start(`${b.site}/states`, 'Bills by state', 'Your state’s utility regulator, shutoff rules and where to get help.') +
    `</table>` +
    p('Got a bill that doesn&rsquo;t add up? Reply to this email and tell us about it. Every reply gets read.') +
    signoff(b, 'Talk soon,')
  return layout(b, { title: 'Welcome to The Billix Brief', preheader: 'You’re confirmed. Here’s what to expect.', body, footer: newsletterFooter(b, { manage: d.manageUrl, unsubscribe: d.unsubscribeUrl }) })
}

export function newsletterAlready(b: Brand, d: { email: string; manageUrl: string; unsubscribeUrl: string }) {
  const body =
    h1(`You&rsquo;re already ${mark('on the list')}`) +
    p(`Someone, probably you, just tried to sign up <strong>${esc(d.email)}</strong> for The Billix Brief again. You&rsquo;re already subscribed, so nothing changed.`) +
    p('Want different topics? You can change them any time.') +
    button(d.manageUrl, 'Manage preferences') +
    signoff(b, 'Thanks for reading,')
  return layout(b, { title: 'You’re already subscribed to The Billix Brief', preheader: 'Nothing changed: you’re already subscribed.', body, footer: newsletterFooter(b, { manage: d.manageUrl, unsubscribe: d.unsubscribeUrl }) })
}
