// Paid ebooks are stored encrypted, because this repository is public. Only the
// download route can turn a file back into a PDF, and only after it has checked
// the Stripe order. Shared by src/lib/shop/ebooks.ts and scripts/encrypt-ebook.mjs.
//
// Format: "BLXE1" (5 bytes) | IV (12 bytes) | GCM auth tag (16 bytes) | ciphertext.
// Key: EBOOK_KEY, 32 random bytes in base64. It is set in Vercel and in .env.local,
// and never committed. To rotate it, generate a new key, re-run the script for each
// book, commit the new .enc files and update EBOOK_KEY in Vercel at the same time.
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'

const MAGIC = Buffer.from('BLXE1')
const IV_BYTES = 12
const TAG_BYTES = 16

/**
 * The ebook key from EBOOK_KEY (base64), or null if it is missing or not 32 bytes.
 * @param {string | undefined} [raw]
 * @returns {Buffer | null}
 */
export function ebookKey(raw = process.env.EBOOK_KEY) {
  if (!raw) return null
  const key = Buffer.from(raw.trim(), 'base64')
  return key.length === 32 ? key : null
}

/** A new random key, base64, for EBOOK_KEY. */
export const newEbookKey = () => randomBytes(32).toString('base64')

/**
 * @param {Uint8Array} plain
 * @param {Buffer} key
 * @returns {Buffer}
 */
export function encryptEbook(plain, key) {
  const iv = randomBytes(IV_BYTES)
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  const body = Buffer.concat([cipher.update(plain), cipher.final()])
  return Buffer.concat([MAGIC, iv, cipher.getAuthTag(), body])
}

/**
 * Throws if the file isn't in this format, the key is wrong or the file was altered.
 * @param {Uint8Array} blob
 * @param {Buffer} key
 * @returns {Buffer}
 */
export function decryptEbook(blob, key) {
  const buf = Buffer.from(blob)
  if (buf.length < MAGIC.length + IV_BYTES + TAG_BYTES || !buf.subarray(0, MAGIC.length).equals(MAGIC)) {
    throw new Error('Not an encrypted Billix ebook')
  }
  const iv = buf.subarray(MAGIC.length, MAGIC.length + IV_BYTES)
  const tag = buf.subarray(MAGIC.length + IV_BYTES, MAGIC.length + IV_BYTES + TAG_BYTES)
  const decipher = createDecipheriv('aes-256-gcm', key, iv)
  decipher.setAuthTag(tag)
  return Buffer.concat([decipher.update(buf.subarray(MAGIC.length + IV_BYTES + TAG_BYTES)), decipher.final()])
}
