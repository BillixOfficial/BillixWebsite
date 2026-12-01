// Renders scripts/og-image/og.html to public/brand/og-image.png (1200 x 630).
// Run from apps/web:  node scripts/og-image/render.mjs
import { chromium } from '@playwright/test'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, resolve } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const out = resolve(here, '../../public/brand/og-image.png')

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
await page.goto(pathToFileURL(resolve(here, 'og.html')).href)
await page.evaluate(() => document.fonts.ready)
await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0))
await page.screenshot({ path: out, type: 'png' })
await browser.close()
console.log('wrote', out)
