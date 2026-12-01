import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { decryptEbook, ebookKey } from './ebook-crypto.mjs'

/**
 * Paid ebooks live in apps/web/private/ebooks (never in public/), so the only way to get
 * one is the download route, which checks the Stripe order first. next.config.ts bundles
 * this folder with that route.
 *
 * The repository is public, so the files are encrypted (ebook-crypto.mjs) and EBOOK_KEY,
 * set only in Vercel and .env.local, turns them back into PDFs. To update a book, run
 * scripts/encrypt-ebook.mjs on the new PDF; replacing the file updates every buyer's link.
 */
const ebooks: Record<string, { file: string; downloadName: string }> = {
  'household-utility-savings-handbook': { file: 'billix-handbook-2026.pdf.enc', downloadName: 'Billix-Household-Utility-Savings-Handbook-2026.pdf' },
}

export const ebookSlugs = Object.keys(ebooks)

/** Thrown when a book exists but can't be opened (missing or wrong EBOOK_KEY, damaged file). */
export class EbookUnavailableError extends Error {}

export async function readEbook(slug: string) {
  const e = ebooks[slug]
  if (!e) return null
  const key = ebookKey()
  if (!key) throw new EbookUnavailableError('EBOOK_KEY is not set')
  const sealed = await readFile(path.join(process.cwd(), 'private', 'ebooks', e.file))
  try {
    return { data: decryptEbook(sealed, key), downloadName: e.downloadName }
  } catch (err) {
    throw new EbookUnavailableError(`Could not decrypt ${e.file}: ${(err as Error).message}`)
  }
}
