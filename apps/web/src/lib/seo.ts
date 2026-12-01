import type { Metadata } from 'next'
import { site, siteUrl } from '@/config/site'

export const OG_IMAGE = { url: '/brand/og-image.png', width: 1200, height: 630, alt: 'Billix: making household expenses easier to understand, manage and afford' }

/**
 * Full page metadata: title, description, canonical, Open Graph and Twitter.
 * Child metadata replaces the root layout's openGraph object, so pages that set
 * their own titles use this helper to keep the share image and site name.
 */
export function pageMetadata({ title, description, path, socialTitle, noindex }: { title: string; description: string; path: string; socialTitle?: string; noindex?: boolean }): Metadata {
  const t = socialTitle ?? title
  return {
    title,
    description,
    alternates: { canonical: path },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: { type: 'website', siteName: 'Billix', title: t, description, url: path, images: [OG_IMAGE] },
    twitter: { card: 'summary_large_image', title: t, description },
  }
}

/** Serializes JSON-LD safely for an inline script tag. */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c')

export const organizationRef = { '@type': 'Organization', '@id': `${site.url}/#organization`, name: 'Billix', url: site.url }

export function serviceJsonLd({ name, description, path, audience }: { name: string; description: string; path: string; audience?: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    description,
    url: siteUrl(path),
    serviceType: 'Household financial education',
    provider: organizationRef,
    areaServed: { '@type': 'Country', name: 'United States' },
    ...(audience ? { audience: { '@type': 'Audience', audienceType: audience } } : {}),
  }
}

export function breadcrumbJsonLd(items: { label: string; href: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label, item: siteUrl(c.href) })),
  }
}
