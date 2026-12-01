// @vitest-environment node
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { afterEach, describe, expect, it } from 'vitest'
import { decryptEbook, ebookKey, encryptEbook, newEbookKey } from '@/lib/shop/ebook-crypto.mjs'
import { EbookUnavailableError, readEbook } from '@/lib/shop/ebooks'

const pdf = Buffer.from('%PDF-1.7\nnot a real book, just bytes\n%%EOF')
const key = ebookKey(newEbookKey())!

describe('ebook encryption', () => {
  it('round-trips and never stores the PDF in the clear', () => {
    const sealed = encryptEbook(pdf, key)
    expect(sealed.subarray(0, 5).toString()).toBe('BLXE1')
    expect(sealed.includes(Buffer.from('%PDF'))).toBe(false)
    expect(decryptEbook(sealed, key).equals(pdf)).toBe(true)
  })

  it('uses a fresh IV each time', () => {
    expect(encryptEbook(pdf, key).equals(encryptEbook(pdf, key))).toBe(false)
  })

  it('rejects a wrong key, an altered file and a plain PDF', () => {
    const sealed = encryptEbook(pdf, key)
    expect(() => decryptEbook(sealed, ebookKey(newEbookKey())!)).toThrow()
    const altered = Buffer.from(sealed)
    altered[altered.length - 1] ^= 1
    expect(() => decryptEbook(altered, key)).toThrow()
    expect(() => decryptEbook(pdf, key)).toThrow('Not an encrypted Billix ebook')
  })

  it('accepts only a 32-byte base64 key', () => {
    expect(ebookKey('')).toBeNull()
    expect(ebookKey(Buffer.alloc(16).toString('base64'))).toBeNull()
    expect(ebookKey(newEbookKey())).not.toBeNull()
  })
})

describe('readEbook', () => {
  const saved = process.env.EBOOK_KEY
  afterEach(() => {
    if (saved === undefined) delete process.env.EBOOK_KEY
    else process.env.EBOOK_KEY = saved
  })

  it('returns null for a book that does not exist', async () => {
    expect(await readEbook('not-a-book')).toBeNull()
  })

  it('reports a setup problem when EBOOK_KEY is missing', async () => {
    delete process.env.EBOOK_KEY
    await expect(readEbook('household-utility-savings-handbook')).rejects.toBeInstanceOf(EbookUnavailableError)
  })

  it('reports a setup problem when EBOOK_KEY is wrong', async () => {
    process.env.EBOOK_KEY = newEbookKey()
    await expect(readEbook('household-utility-savings-handbook')).rejects.toBeInstanceOf(EbookUnavailableError)
  })

  // Runs where the real key is available (EBOOK_KEY in the environment), e.g.
  // `node --env-file=.env.local node_modules/vitest/vitest.mjs run tests/unit/ebook-crypto.test.ts`.
  it.skipIf(!ebookKey(saved))('decrypts the committed handbook to a PDF', async () => {
    const book = await readEbook('household-utility-savings-handbook')
    expect(book!.data.subarray(0, 5).toString()).toBe('%PDF-')
    expect(book!.downloadName).toMatch(/\.pdf$/)
    const sealed = readFileSync('private/ebooks/billix-handbook-2026.pdf.enc')
    expect(sealed.includes(Buffer.from('%PDF'))).toBe(false)
    expect(createHash('sha256').update(book!.data).digest('hex')).toHaveLength(64)
  })
})
