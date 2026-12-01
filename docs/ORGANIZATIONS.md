# Organizations (B2B) section

Institutional pages that let banks, nonprofits, housing and workforce organizations,
schools, government agencies and utilities evaluate Billix and send an inquiry.
Added November 2026 on branch `feat/organizations`.

## Routes

| Route | Purpose |
|---|---|
| `/organizations` | Landing page: problems, value, five featured solutions, audiences, process, FAQ |
| `/organizations/programs` | All programs, comparison table, educational approach |
| `/organizations/financial-readiness` | Flagship two-session Household Financial Readiness Pilot |
| `/organizations/workshops` | Community workshops and topics (each linked to the published Billix material it draws on) |
| `/organizations/curriculum-licensing` | License components and delivery models |
| `/organizations/sponsored-programs` | Sponsor / partner / Billix model, regulatory caveat |
| `/organizations/utility-assistance` | Technology, with an honest status per capability (replaces `/business`, which 308-redirects here) |
| `/organizations/[segment]` | Six industry pages: `financial-institutions`, `housing`, `workforce-development`, `nonprofits`, `government-utilities`, `education` |
| `/organizations/resources` | Six PDFs plus the program methodology |
| `/organizations/contact` | Inquiry form; `?service=`, `?request=` and `?type=` preselect allowlisted values |
| `/about` | Company page with leadership (replaces the generic info page) |

## Where things live

- Content (single source of truth, no prices): `apps/web/src/content/organizations.ts`
- Unpublished case-study model and renderer: `src/content/case-studies.ts`, `src/components/organizations/case-study.tsx`
- Shared UI: `src/components/organizations/org-ui.tsx`; tracking links: `tracking.tsx`
- Inquiry form: `src/components/organizations/inquiry-form.tsx`; allowlists and validation: `src/lib/inquiry.ts`
- Backend: `supabase/functions/api/index.ts` (production) and `apps/api/app/modules/organizations` (local/CI mirror), table `organization_inquiries`
- PDFs: built by `apps/web/scripts/org-docs/build.py` into `public/downloads/organizations/` (usage notes at the top of the script)

## Analytics (no provider connected)

`src/lib/analytics.ts` records events in memory (`window.billixEvents`) and dispatches a
`billix:analytics` DOM event. Nothing is sent over the network and no cookies are set.
Connect a provider by listening for that event in one place.

Events: `organization_page_view`, `institutional_cta_clicked`, `program_viewed`, `pilot_viewed`,
`resource_downloaded`, `consultation_requested`, `inquiry_form_started`, `inquiry_submitted`,
`inquiry_submission_failed`, `demo_requested`, `licensing_inquiry`, `sponsorship_inquiry`.

Only allowlisted properties pass (`path`, `service`, `request_type`, `organization_type`, `segment`,
`resource`, `cta`, `utm_source`, `utm_medium`, `utm_campaign`, `referrer_path`, `status`), and values
that look like an email or phone number are dropped. Names, emails, phones and messages never
reach an event.

## Campaign attribution

`src/lib/attribution.ts`, mounted through `CampaignCapture` in the root layout:
- On the first page of a visit (or any page opened from a new campaign link), `utm_source`,
  `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, the external referrer's host and the
  landing path are kept in `sessionStorage` (cleared when the tab closes; no cookies).
- The previous page of the visit is also kept, because `document.referrer` doesn't change on
  client-side navigation.
- They're sent only with an inquiry the visitor submits. Values are validated on the client and
  again on the server; invalid attribution is stored as NULL rather than rejected.

Example outreach link: `https://billixapp.com/organizations/financial-institutions?utm_source=email&utm_medium=outreach&utm_campaign=banks-2026q4`

## Rules the tests enforce

`tests/unit/content-integrity.test.ts`: every institutional link resolves; no dollar amounts in
institutional content or page source; each linked PDF exists with the advertised page count; only
live technology is labeled Available; no case study is published without written approvals;
outcomes are phrased as objectives. `tests/e2e/organizations.spec.ts` covers the journey from the
homepage to a preselected inquiry, failure and fallback paths, untrusted query values, keyboard use,
the `/business` redirect and horizontal overflow.
