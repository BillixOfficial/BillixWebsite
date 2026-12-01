import { expect, test, type Page } from '@playwright/test'

// The API is mocked here; apps/api tests cover the backend and the request contract.
const API = 'http://localhost:8000'
const cors = { 'access-control-allow-origin': '*' }

async function events(page: Page) {
  return page.evaluate(() => (window as unknown as { billixEvents?: { event: string; props: Record<string, unknown> }[] }).billixEvents ?? [])
}

async function fillRequired(page: Page) {
  await page.getByLabel('Full name').fill('Test Person')
  await page.getByLabel('Work email').fill('test.person@example.org')
  await page.getByLabel('Organization name').fill('Example Community Action Agency')
  await page.getByLabel('Message').fill('We serve about 20 first-time renters each quarter and would like a pilot this spring.')
}

test('institutional journey: homepage to a pilot inquiry with the service preselected', async ({ page }) => {
  let body: Record<string, unknown> | null = null
  await page.route(`${API}/v1/organizations/inquiries`, async (route) => {
    body = route.request().postDataJSON()
    await route.fulfill({ status: 201, json: { reference: 'BLX-TEST2345', message: 'ok' }, headers: cors })
  })
  await page.goto('/?utm_source=email&utm_medium=outreach&utm_campaign=nonprofits-2026q4')
  await page.getByRole('link', { name: 'Solutions for Organizations' }).first().click()
  await expect(page).toHaveURL(/\/organizations$/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Practical household financial education')
  await page.getByRole('link', { name: 'Household Financial Readiness Pilot' }).first().click()
  await expect(page).toHaveURL(/\/organizations\/financial-readiness$/)
  await expect(page.getByRole('heading', { name: 'What your organization receives' })).toBeVisible()
  await page.getByRole('link', { name: 'Request pilot information' }).first().click()
  await expect(page).toHaveURL(/service=financial-readiness-pilot/)
  await expect(page.getByLabel('Service of interest')).toHaveValue('financial-readiness-pilot')
  await expect(page.getByLabel('What would you like?')).toHaveValue('information')

  // Client-side validation first.
  await page.getByRole('button', { name: 'Send inquiry' }).click()
  await expect(page.getByText('Enter your full name.')).toBeVisible()
  await expect(page.getByLabel('Full name')).toBeFocused()

  await fillRequired(page)
  await page.getByLabel('Organization type').selectOption('nonprofit')
  await page.getByLabel('State').selectOption('MI')
  await page.getByRole('button', { name: 'Send inquiry' }).click()
  await expect(page.getByRole('heading', { name: 'Thank you. Your inquiry is in.' })).toBeVisible()
  await expect(page.getByText('BLX-TEST2345')).toBeVisible()

  expect(body).toMatchObject({
    full_name: 'Test Person',
    email: 'test.person@example.org',
    organization: 'Example Community Action Agency',
    service: 'financial-readiness-pilot',
    request_type: 'information',
    organization_type: 'nonprofit',
    state: 'MI',
    website: '',
    utm_source: 'email',
    utm_medium: 'outreach',
    utm_campaign: 'nonprofits-2026q4',
    source_path: '/organizations/financial-readiness',
  })
  // Optional fields left blank are not sent.
  expect(body).not.toHaveProperty('phone')

  // Analytics recorded the conversion without personal information.
  const log = await events(page)
  expect(log.map((e) => e.event)).toContain('inquiry_submitted')
  const serialized = JSON.stringify(log)
  expect(serialized).not.toContain('example.org')
  expect(serialized).not.toContain('Test Person')
  expect(serialized).not.toContain('first-time renters')
})

test('a failed submission shows an error and never a success message', async ({ page }) => {
  await page.route(`${API}/v1/organizations/inquiries`, (route) => route.fulfill({ status: 500, json: { error: { message: 'Something went wrong. Please try again.' } }, headers: cors }))
  await page.goto('/organizations/contact?service=workshops&request=proposal')
  await expect(page.getByRole('heading', { name: 'Request a proposal' })).toBeVisible()
  await fillRequired(page)
  await page.getByRole('button', { name: 'Send inquiry' }).click()
  await expect(page.locator('form').getByRole('alert')).toContainText('Something went wrong')
  await expect(page.getByText('Your inquiry is in')).toHaveCount(0)
  expect((await events(page)).map((e) => e.event)).toContain('inquiry_submission_failed')
})

test('a request link clicked while the form is open updates the form and keeps what was typed', async ({ page }) => {
  await page.goto('/organizations/contact?service=workshops&request=information')
  await page.getByLabel('Full name').fill('Test Person')
  await page.locator('footer').getByRole('link', { name: 'Request a Proposal' }).click()
  await expect(page).toHaveURL(/request=proposal/)
  await expect(page.getByLabel('What would you like?')).toHaveValue('proposal')
  await expect(page.getByLabel('Service of interest')).toHaveValue('workshops')
  await expect(page.getByLabel('Full name')).toHaveValue('Test Person')
})

test('untrusted query values are ignored', async ({ page }) => {
  await page.goto('/organizations/contact?service=%3Cscript%3E&request=delete-everything&type=admin')
  await expect(page.getByLabel('Service of interest')).toHaveValue('')
  await expect(page.getByLabel('What would you like?')).toHaveValue('information')
  await expect(page.getByLabel('Organization type')).toHaveValue('')
})

test('keyboard-only user can complete and submit an inquiry', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Keyboard flow is checked on desktop')
  await page.route(`${API}/v1/organizations/inquiries`, (route) => route.fulfill({ status: 201, json: { reference: 'BLX-KEYBOARD', message: 'ok' }, headers: cors }))
  await page.goto('/organizations/contact?service=curriculum-licensing&request=consultation')
  await page.getByLabel('Full name').focus()
  await page.keyboard.type('Test Person')
  await page.keyboard.press('Tab') // job title
  await page.keyboard.press('Tab') // email
  await page.keyboard.type('test.person@example.org')
  await page.keyboard.press('Tab') // phone
  await page.keyboard.press('Tab') // organization
  await page.keyboard.type('Example College')
  await page.getByLabel('Message').focus()
  await page.keyboard.type('We would like to license two lessons for a student success course.')
  await page.getByRole('button', { name: 'Send inquiry' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Thank you. Your inquiry is in.' })).toBeFocused()
})

test('desktop For Organizations menu opens with the keyboard and closes with Escape', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Desktop navigation')
  await page.goto('/learn')
  const trigger = page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: 'For Organizations' })
  await trigger.focus()
  await page.keyboard.press('ArrowDown')
  await expect(trigger).toHaveAttribute('aria-expanded', 'true')
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: /^Overview/ })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await expect(trigger).toBeFocused()
})

test('old business solutions URL redirects permanently', async ({ request }) => {
  const res = await request.get('/business', { maxRedirects: 0 })
  expect(res.status()).toBe(308)
  expect(res.headers()['location']).toContain('/organizations/utility-assistance')
})

test('institutional pages have no horizontal overflow', async ({ page }) => {
  for (const path of ['/', '/organizations', '/organizations/programs', '/organizations/financial-readiness', '/organizations/contact', '/organizations/utility-assistance', '/organizations/financial-institutions']) {
    await page.goto(path)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow, path).toBeLessThanOrEqual(0)
  }
})
