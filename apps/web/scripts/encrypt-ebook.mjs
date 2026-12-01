// Encrypts a paid ebook PDF for the shop. The repository is public, so only the
// encrypted file is committed; the readable PDF stays on your own computer.
//
//   cd apps/web
//   node --env-file=.env.local scripts/encrypt-ebook.mjs <book.pdf> private/ebooks/<name>.pdf.enc
//   node scripts/encrypt-ebook.mjs --new-key      # prints a fresh EBOOK_KEY (rotation only)
//
// EBOOK_KEY must match the one set in Vercel, or buyers' downloads will fail.
// After encrypting, the script decrypts the result and compares it with the original.
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { decryptEbook, ebookKey, encryptEbook, newEbookKey } from '../src/lib/shop/ebook-crypto.mjs'

const [input, output] = process.argv.slice(2)
if (input === '--new-key') {
  console.log(newEbookKey())
  process.exit(0)
}
if (!input || !output || !output.endsWith('.enc')) {
  console.error('Usage: node --env-file=.env.local scripts/encrypt-ebook.mjs <book.pdf> private/ebooks/<name>.pdf.enc')
  process.exit(1)
}
const key = ebookKey()
if (!key) {
  console.error('EBOOK_KEY is missing or is not 32 bytes of base64. Add it to .env.local (the same value as in Vercel).')
  process.exit(1)
}
const plain = readFileSync(input)
if (plain.subarray(0, 5).toString() !== '%PDF-') {
  console.error(`${input} is not a PDF.`)
  process.exit(1)
}
const sealed = encryptEbook(plain, key)
const sha = (b) => createHash('sha256').update(b).digest('hex')
if (sha(decryptEbook(sealed, key)) !== sha(plain)) {
  console.error('Round trip failed; nothing written.')
  process.exit(1)
}
writeFileSync(output, sealed)
console.log(`Wrote ${output} (${sealed.length.toLocaleString()} bytes). PDF sha256 ${sha(plain).slice(0, 16)}…`)
