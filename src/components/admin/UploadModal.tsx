'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { MONTH_NAMES } from '@/lib/types'
import { uploadPhoto } from '@/app/admin/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface Props {
  open: boolean
  onClose: () => void
}

export default function UploadModal({ open, onClose }: Props) {
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)
  const [isFavorite, setIsFavorite] = useState(false)

  const currentYear = new Date().getFullYear()
  const [year, setYear] = useState(String(currentYear))
  const [month, setMonth] = useState('1')
  const [sortOrder, setSortOrder] = useState('0')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const fd = new FormData(e.currentTarget)
    fd.set('year', year)
    fd.set('month', month)
    fd.set('sort_order', sortOrder)
    if (isFavorite) fd.set('is_favorite', 'on')
    const result = await uploadPhoto(fd)
    setLoading(false)
    if (result.error) { setError(result.error); return }
    handleClose()
    router.refresh()
  }

  function handleClose() {
    if (loading) return
    setError(null)
    setFileName(null)
    setIsFavorite(false)
    setYear(String(currentYear))
    setMonth('1')
    setSortOrder('0')
    formRef.current?.reset()
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => { if (!isOpen) handleClose() }}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto" showCloseButton>
        <DialogHeader>
          <DialogTitle>Upload new photo</DialogTitle>
        </DialogHeader>

        <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
          {/* File picker */}
          <label className="block cursor-pointer">
            <div className="border-2 border-dashed border-border rounded-xl p-6 text-center hover:border-ring transition-colors">
              <span className="text-2xl">📸</span>
              <p className="mt-2 text-sm text-muted-foreground">
                {fileName ?? 'Click to choose a photo'}
              </p>
              <p className="text-xs text-muted-foreground/50 mt-1">JPG, PNG, HEIC, WEBP</p>
            </div>
            <input
              name="file"
              type="file"
              accept="image/*"
              required
              className="sr-only"
              onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
            />
          </label>

          {/* Year + Month */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Year *</Label>
              <Input
                name="year"
                type="number"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                min={2000}
                max={2100}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Month *</Label>
              <Select value={month} onValueChange={(val) => setMonth(val ?? '1')}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MONTH_NAMES.map((name, i) => (
                    <SelectItem key={i + 1} value={String(i + 1)}>{name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="note">Note</Label>
            <Input id="note" name="note" placeholder="A short memory caption…" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="caption">Caption</Label>
            <Input id="caption" name="caption" placeholder="Longer description (optional)" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="taken_at">Date &amp; time taken</Label>
            <Input id="taken_at" name="taken_at" type="datetime-local" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="location">Location</Label>
            <Input id="location" name="location" placeholder="e.g. Goa, India" />
          </div>

          <div className="grid grid-cols-2 gap-3 items-end">
            <div className="space-y-1.5">
              <Label>Sort order</Label>
              <Input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              />
            </div>
            <label className="flex items-center gap-2 cursor-pointer pb-2">
              <Checkbox
                checked={isFavorite}
                onCheckedChange={(checked) => setIsFavorite(Boolean(checked))}
              />
              <span className="text-sm text-muted-foreground">Mark as favorite ⭐</span>
            </label>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" disabled={loading} onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Uploading…' : 'Upload'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
