'use client'

import { Photo, MONTH_NAMES } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Checkbox } from '@/components/ui/checkbox'
import { Separator } from '@/components/ui/separator'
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

interface Props {
  open: boolean
  photo: Pick<Photo, 'note' | 'caption' | 'month' | 'year'>
  fields: EditState
  saving: boolean
  error: string | null
  onSet: <K extends keyof EditState>(key: K, value: EditState[K]) => void
  onSave: () => void
  onClose: () => void
}

export default function EditPhotoDialog({ open, photo, fields, saving, error, onSet, onSave, onClose }: Props) {
  return (
    <Dialog open={open} onOpenChange={(isOpen) => { if (!isOpen) onClose() }}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>
            Edit photo
            <span className="ml-2 text-xs font-normal text-muted-foreground">
              {MONTH_NAMES[photo.month - 1]} {photo.year}
            </span>
          </DialogTitle>
        </DialogHeader>

        <Separator />

        <div className="space-y-3">
          <Field label="Note">
            <Input
              value={fields.note}
              onChange={(e) => onSet('note', e.target.value)}
              placeholder="Short memory caption…"
            />
          </Field>

          <Field label="Caption">
            <Input
              value={fields.caption}
              onChange={(e) => onSet('caption', e.target.value)}
              placeholder="Longer description…"
            />
          </Field>

          <Field label="Date & time taken">
            <Input
              type="datetime-local"
              value={fields.taken_at}
              onChange={(e) => onSet('taken_at', e.target.value)}
            />
          </Field>

          <Field label="Location">
            <Input
              value={fields.location}
              onChange={(e) => onSet('location', e.target.value)}
              placeholder="e.g. Goa, India"
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Month">
              <Select
                value={String(fields.month)}
                onValueChange={(val) => onSet('month', Number(val ?? fields.month))}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MONTH_NAMES.map((name, i) => (
                    <SelectItem key={i + 1} value={String(i + 1)}>{name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Year">
              <Input
                type="number"
                value={fields.year}
                onChange={(e) => onSet('year', Number(e.target.value))}
                min={2000}
                max={2100}
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3 items-end">
            <Field label="Sort order">
              <Input
                type="number"
                value={fields.sort_order}
                onChange={(e) => onSet('sort_order', Number(e.target.value))}
              />
            </Field>
            <label className="flex items-center gap-2 cursor-pointer pb-2">
              <Checkbox
                checked={fields.is_favorite}
                onCheckedChange={(checked) => onSet('is_favorite', Boolean(checked))}
              />
              <span className="text-sm text-muted-foreground">Favorite ⭐</span>
            </label>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </div>

        <Separator />

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button disabled={saving} onClick={onSave}>
            {saving ? 'Saving…' : 'Save changes'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      {children}
    </div>
  )
}

export type { EditState }
