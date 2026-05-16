/**
 * Photo upload script — uploads your month folders to Supabase Storage
 * and inserts metadata rows into the photos table.
 *
 * Usage:
 *   SUPABASE_URL=xxx SUPABASE_KEY=your_service_role_key \
 *   PHOTOS_DIR=/path/to/your/photos/folder \
 *   node scripts/upload-photos.mjs
 *
 * Expected folder structure:
 *   photos/
 *     2024-06/          ← YYYY-MM  (or "June 2024", "Jun 2024", "2024/June")
 *       IMG_001.jpg
 *       IMG_002.heic
 *       caption.txt     ← optional: one caption per line, matches file order
 *     2024-07/
 *       ...
 */

import fs from 'fs'
import path from 'path'
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = process.env.SUPABASE_URL
const SUPABASE_KEY = process.env.SUPABASE_KEY         // service role key
const PHOTOS_DIR  = process.env.PHOTOS_DIR ?? './photos'
const BUCKET      = 'photos'

const SUPPORTED_EXTS = new Set(['.jpg', '.jpeg', '.png', '.heic', '.heif', '.webp', '.gif'])

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('❌  Set SUPABASE_URL and SUPABASE_KEY env vars first.')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)

function parseMonthFolder(name) {
  // Try YYYY-MM or YYYY_MM
  let m = name.match(/^(\d{4})[-_](\d{1,2})$/)
  if (m) return { year: +m[1], month: +m[2] }

  // Try Month YYYY or YYYY Month
  const MONTHS = ['january','february','march','april','may','june',
                  'july','august','september','october','november','december']
  const lower = name.toLowerCase()
  for (let i = 0; i < MONTHS.length; i++) {
    if (lower.includes(MONTHS[i])) {
      const yearMatch = name.match(/\d{4}/)
      if (yearMatch) return { year: +yearMatch[0], month: i + 1 }
    }
  }
  return null
}

async function uploadFolder(folderPath, year, month) {
  const files = fs.readdirSync(folderPath)
    .filter(f => SUPPORTED_EXTS.has(path.extname(f).toLowerCase()))
    .sort()

  // Load captions if available
  const captionFile = path.join(folderPath, 'caption.txt')
  const captions = fs.existsSync(captionFile)
    ? fs.readFileSync(captionFile, 'utf8').split('\n').map(l => l.trim())
    : []

  console.log(`\n📁  ${year}-${String(month).padStart(2,'0')} — ${files.length} photos`)

  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    const filePath = path.join(folderPath, file)
    const storagePath = `${year}/${String(month).padStart(2,'0')}/${file}`
    const caption = captions[i] || null

    // Upload to storage
    const fileBytes = fs.readFileSync(filePath)
    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(storagePath, fileBytes, { upsert: true, contentType: guessMime(file) })

    if (uploadError) {
      console.error(`  ❌  ${file}: ${uploadError.message}`)
      continue
    }

    // Insert metadata
    const { error: dbError } = await supabase.from('photos').upsert({
      storage_path: storagePath,
      month,
      year,
      caption,
      sort_order: i,
      is_favorite: false,
    }, { onConflict: 'storage_path' })

    if (dbError) {
      console.error(`  ❌  DB insert for ${file}: ${dbError.message}`)
    } else {
      console.log(`  ✅  ${file}${caption ? ` — "${caption}"` : ''}`)
    }
  }
}

function guessMime(filename) {
  const ext = path.extname(filename).toLowerCase()
  const map = {
    '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
    '.png': 'image/png',  '.webp': 'image/webp',
    '.gif': 'image/gif',  '.heic': 'image/heic',
    '.heif': 'image/heif',
  }
  return map[ext] ?? 'application/octet-stream'
}

async function main() {
  if (!fs.existsSync(PHOTOS_DIR)) {
    console.error(`❌  PHOTOS_DIR not found: ${PHOTOS_DIR}`)
    process.exit(1)
  }

  const folders = fs.readdirSync(PHOTOS_DIR, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .map(d => d.name)
    .sort()

  let uploaded = 0
  for (const folder of folders) {
    const parsed = parseMonthFolder(folder)
    if (!parsed) {
      console.warn(`⚠️   Skipping unrecognized folder name: "${folder}"`)
      continue
    }
    await uploadFolder(path.join(PHOTOS_DIR, folder), parsed.year, parsed.month)
    uploaded++
  }

  console.log(`\n🎉  Done! Processed ${uploaded} month folder(s).`)
}

main().catch(err => { console.error(err); process.exit(1) })
