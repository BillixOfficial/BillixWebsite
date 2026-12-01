'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, type ComponentProps } from 'react'
import { track, type AnalyticsEvent, type AnalyticsProps } from '@/lib/analytics'
import { captureAttribution, recordPath } from '@/lib/attribution'

/** A Next.js link that records an analytics event when clicked. */
export function TrackedLink({ event, eventProps, onClick, ...props }: ComponentProps<typeof Link> & { event: AnalyticsEvent; eventProps?: AnalyticsProps }) {
  return (
    <Link
      {...props}
      onClick={(e) => {
        track(event, eventProps)
        onClick?.(e)
      }}
    />
  )
}

/** A plain anchor (downloads, mailto) that records an analytics event when clicked. */
export function TrackedAnchor({ event, eventProps, onClick, ...props }: ComponentProps<'a'> & { event: AnalyticsEvent; eventProps?: AnalyticsProps }) {
  return (
    <a
      {...props}
      onClick={(e) => {
        track(event, eventProps)
        onClick?.(e)
      }}
    />
  )
}

/** Records page-level events once when the page is shown. Renders nothing. */
export function TrackView({ events, eventProps }: { events: AnalyticsEvent[]; eventProps?: AnalyticsProps }) {
  const key = events.join(',')
  useEffect(() => {
    for (const e of key.split(',')) track(e as AnalyticsEvent, eventProps)
    // eventProps are static per page; re-running on identity changes would double count.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return null
}

/** Keeps campaign parameters and the previous page for this visit (sessionStorage only). Mounted once in the root layout. */
export function CampaignCapture() {
  const pathname = usePathname()
  useEffect(() => {
    captureAttribution()
  }, [])
  useEffect(() => {
    recordPath(pathname)
  }, [pathname])
  return null
}
