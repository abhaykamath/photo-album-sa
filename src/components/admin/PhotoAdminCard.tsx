'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { AnimatePresence, motion } from 'framer-motion'
import { Photo, MONTH_NAMES } from '@/lib/types'
import { updateMetadata, replacePhoto, deletePhoto } from '@/app/admin/actions'

function toDatetimeLocal(iso: string | null): string {
  if (!iso) return ''
  return new Date(iso).toISOString().slice(0, 16)
}

interface EditState {
  note: string
  caption: string
  taken_at: string
  location: string
  is_favorite: boolean
  sort_order: number
  month: number
  year: number
}

export default function PhotoAdminCard({ photo }: { photo: Photo }) {
  const router = useRouter()
  const replaceInputRef = useRef<HTMLInputElement>(null)

  const [editing, setEditing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [saving, setSaving] = useState(false)
  const [replacing, setReplacing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [fields, setFields] = useState<EditState>({
    note: photo.note ?? '',
    caption: photo.caption ?? '',
    taken_at: toDatetimeLocal(photo.taken_at),
    location: photo.location ?? '',
    is_favorite: photo.is_favorite,
    sort_order: photo.sort_order,
    month: photo.month,
    year: photo.year,
  })

  function set<K extends keyof EditState>(key: K, value: EditState[K]) {
    setFields((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSave() {
    setSaving(true)
    setError(null)
    const result = await updateMetadata(photo.id, {
      note: fields.note || null,
      caption: fields.caption || null,
      taken_at: fields.taken_at ? new Date(fields.taken_at).toISOString() : null,
      location: fields.location || null,
      is_favorite: fields.is_favorite,
      sort_order: fields.sort_order,
      month: fields.month,
      year: fields.year,
    })
    setSaving(false)
    if (result.error) { setError(result.error); return }
    setEditing(false)
    router.refresh()
  }

  async function handleReplace(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setReplacing(true)
    setError(null)
    const fd = new FormData()
    fd.append('file', file)
    fd.append('year', String(photo.year))
    fd.append('month', String(photo.month))
    const result = await replacePhoto(photo.id, photo.storage_path, fd)
    setReplacing(false)
    // Reset file input so same file can be re-selected if needed
    if (replaceInputRef.current) replaceInputRef.current.value = ''
    if (result.error) { setError(result.error); return }
    router.refresh()
  }

  async function handleDelete() {
    setDeleting(true)
    const result = await deletePhoto(photo.id, photo.storage_path)
    if (result.error) {
      setDeleting(false)
      setError(result.error)
      setConfirmDelete(false)
      return
    }
    router.refresh()
  }

  const monthName = MONTH_NAMES[photo.month - 1]

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
      {/* Thumbnail */}
      <div className="relative h-44 bg-gray-100 flex-shrink-0">
        <Image
          src={photo.public_url}
          alt={photo.note ?? photo.caption ?? `${monthName} ${photo.year}`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover"
        />
        {photo.is_favorite && (
          <span className="absolute top-2 right-2 text-sm leading-none drop-shadow">⭐</span>
        )}
        {(replacing || deleting) && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-white text-sm">{replacing ? 'Replacing…' : 'Deleting…'}</span>
          </div>
        )}
      </div>

      {/* Metadata summary */}
      <div className="px-3 py-2.5 flex-1 space-y-0.5 min-h-0">
        <p className="text-xs font-medium text-gray-700 truncate">
          {photo.note ?? photo.caption ?? <span className="text-gray-300 italic">no note</span>}
        </p>
        <p className="text-xs text-gray-400">{monthName} {photo.year} · sort {photo.sort_order}</p>
        <p className="text-xs text-gray-300 truncate">{photo.storage_path}</p>
      </div>

      {/* Action buttons */}
      <div className="px-3 pb-3 flex gap-2">
        <button
          onClick={() => { setEditing((v) => !v); setError(null); setConfirmDelete(false) }}
          className="flex-1 py-1.5 rounded-lg text-xs font-medium bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
        >
          {editing ? 'Close' : 'Edit'}
        </button>

        <button
          onClick={() => replaceInputRef.current?.click()}
          disabled={replacing}
          className="flex-1 py-1.5 rounded-lg text-xs font-medium bg-amber-50 text-amber-700 hover:bg-amber-100 disabled:opacity-50 transition-colors"
        >
          Replace
        </button>
        <input
          ref={replaceInputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={handleReplace}
        />

        {!confirmDelete ? (
          <button
            onClick={() => { setConfirmDelete(true); setEditing(false) }}
            disabled={deleting}
            className="flex-1 py-1.5 rounded-lg text-xs font-medium bg-red-50 text-red-600 hover:bg-red-100 disabled:opacity-50 transition-colors"
          >
            Delete
          </button>
        ) : (
          <div className="flex-1 flex gap-1">
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="flex-1 py-1.5 rounded-lg text-xs font-medium bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 transition-colors"
            >
              Sure?
            </button>
            <button
              onClick={() => setConfirmDelete(false)}
              className="flex-1 py-1.5 rounded-lg text-xs font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
            >
              No
            </button>
          </div>
        )}
      </div>

      {/* Inline edit form */}
      <AnimatePresence>
        {editing && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden border-t border-gray-100"
          >
            <div className="p-3 space-y-2.5 bg-gray-50">
              {/* Note */}
              <Field label="Note">
                <input
                  type="text"
                  value={fields.note}
                  onChange={(e) => set('note', e.target.value)}
                  placeholder="Short memory caption…"
                  className={inputCls}
                />
              </Field>

              {/* Caption */}
              <Field label="Caption">
                <input
                  type="text"
                  value={fields.caption}
                  onChange={(e) => set('caption', e.target.value)}
                  placeholder="Longer description…"
                  className={inputCls}
                />
              </Field>

              {/* Date & time */}
              <Field label="Date & time taken">
                <input
                  type="datetime-local"
                  value={fields.taken_at}
                  onChange={(e) => set('taken_at', e.target.value)}
                  className={inputCls}
                />
              </Field>

              {/* Location */}
              <Field label="Location">
                <input
                  type="text"
                  value={fields.location}
                  onChange={(e) => set('location', e.target.value)}
                  placeholder="e.g. Goa, India"
                  className={inputCls}
                />
              </Field>

              {/* Month + Year */}
              <div className="grid grid-cols-2 gap-2">
                <Field label="Month">
                  <select
                    value={fields.month}
                    onChange={(e) => set('month', Number(e.target.value))}
                    className={inputCls}
                  >
                    {MONTH_NAMES.map((name, i) => (
                      <option key={i + 1} value={i + 1}>{name}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Year">
                  <input
                    type="number"
                    value={fields.year}
                    onChange={(e) => set('year', Number(e.target.value))}
                    min={2000}
                    max={2100}
                    className={inputCls}
                  />
                </Field>
              </div>

              {/* Sort order + Favorite */}
              <div className="grid grid-cols-2 gap-2 items-end">
                <Field label="Sort order">
                  <input
                    type="number"
                    value={fields.sort_order}
                    onChange={(e) => set('sort_order', Number(e.target.value))}
                    className={inputCls}
                  />
                </Field>
                <label className="flex items-center gap-1.5 cursor-pointer pb-0.5">
                  <input
                    type="checkbox"
                    checked={fields.is_favorite}
                    onChange={(e) => set('is_favorite', e.target.checked)}
                    className="w-3.5 h-3.5 accent-blue-600"
                  />
                  <span className="text-xs text-gray-600">Favorite ⭐</span>
                </label>
              </div>

              {error && (
                <p className="text-xs text-red-500 bg-red-50 rounded px-2 py-1">{error}</p>
              )}

              {/* Save / Cancel */}
              <div className="flex gap-2 pt-0.5">
                <button
                  onClick={() => { setEditing(false); setError(null) }}
                  className="flex-1 py-1.5 rounded-lg text-xs font-medium border border-gray-200 text-gray-500 hover:bg-gray-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 py-1.5 rounded-lg text-xs font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  {saving ? 'Saving…' : 'Save'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

const inputCls =
  'w-full px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-medium text-gray-400 mb-1">{label}</p>
      {children}
    </div>
  )
}
