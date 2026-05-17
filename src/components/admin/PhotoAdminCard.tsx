'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Photo, MONTH_NAMES } from '@/lib/types'
import { updateMetadata, replacePhoto, deletePhoto } from '@/app/admin/actions'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import EditPhotoDialog, { type EditState } from './EditPhotoDialog'

function toDatetimeLocal(iso: string | null): string {
  if (!iso) return ''
  return new Date(iso).toISOString().slice(0, 16)
}

export default function PhotoAdminCard({ photo }: { photo: Photo }) {
  const router = useRouter()
  const replaceInputRef = useRef<HTMLInputElement>(null)

  const [editOpen, setEditOpen] = useState(false)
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
    setEditOpen(false)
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
    <>
      <div className="bg-card rounded-xl ring-1 ring-foreground/10 overflow-hidden flex flex-col text-sm">
        {/* Thumbnail */}
        <div className="relative h-44 bg-muted flex-shrink-0">
          <Image
            src={photo.public_url}
            alt={photo.note ?? photo.caption ?? `${monthName} ${photo.year}`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover"
          />
          {photo.is_favorite && (
            <Badge className="absolute top-2 right-2" variant="secondary">⭐ Fav</Badge>
          )}
          {(replacing || deleting) && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <span className="text-white text-sm">{replacing ? 'Replacing…' : 'Deleting…'}</span>
            </div>
          )}
        </div>

        {/* Metadata summary */}
        <div className="px-3 py-2.5 flex-1 space-y-0.5 min-h-0">
          <p className="text-xs font-medium text-foreground truncate">
            {photo.note ?? photo.caption ?? <span className="text-muted-foreground/50 italic">no note</span>}
          </p>
          <p className="text-xs text-muted-foreground">{monthName} {photo.year} · sort {photo.sort_order}</p>
          <p className="text-xs text-muted-foreground/50 truncate">{photo.storage_path}</p>
        </div>

        {/* Action buttons */}
        <div className="px-3 pb-3 flex gap-2">
          <Button
            size="sm" variant="outline" className="flex-1 text-xs"
            onClick={() => { setEditOpen(true); setError(null); setConfirmDelete(false) }}
          >
            Edit
          </Button>

          <Button
            size="sm" variant="outline" className="flex-1 text-xs"
            disabled={replacing}
            onClick={() => replaceInputRef.current?.click()}
          >
            Replace
          </Button>
          <input ref={replaceInputRef} type="file" accept="image/*" className="sr-only" onChange={handleReplace} />

          {!confirmDelete ? (
            <Button
              size="sm" variant="destructive" className="flex-1 text-xs"
              disabled={deleting}
              onClick={() => setConfirmDelete(true)}
            >
              Delete
            </Button>
          ) : (
            <div className="flex-1 flex gap-1">
              <Button
                size="sm" variant="destructive" className="flex-1 text-xs bg-destructive text-destructive-foreground"
                disabled={deleting} onClick={handleDelete}
              >
                Sure?
              </Button>
              <Button size="sm" variant="outline" className="flex-1 text-xs" onClick={() => setConfirmDelete(false)}>
                No
              </Button>
            </div>
          )}
        </div>

        {error && !editOpen && (
          <div className="px-3 pb-3">
            <Alert variant="destructive">
              <AlertDescription className="text-xs">{error}</AlertDescription>
            </Alert>
          </div>
        )}
      </div>

      <EditPhotoDialog
        open={editOpen}
        photo={photo}
        fields={fields}
        saving={saving}
        error={error}
        onSet={set}
        onSave={handleSave}
        onClose={() => { setEditOpen(false); setError(null) }}
      />
    </>
  )
}
