'use client'

import { useState } from 'react'
import { Photo, MONTH_NAMES } from '@/lib/types'
import PhotoAdminCard from './PhotoAdminCard'
import UploadModal from './UploadModal'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface Props {
  photos: Photo[]
}

export default function PhotoAdminGrid({ photos }: Props) {
  const [selectedYear, setSelectedYear] = useState<number | null>(null)
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null)
  const [uploadOpen, setUploadOpen] = useState(false)

  const years = [...new Set(photos.map((p) => p.year))].sort((a, b) => b - a)

  const filtered = photos.filter((p) => {
    if (selectedYear !== null && p.year !== selectedYear) return false
    if (selectedMonth !== null && p.month !== selectedMonth) return false
    return true
  })

  function handleYearChange(value: string | null) {
    setSelectedYear(value ? Number(value) : null)
    setSelectedMonth(null)
  }

  return (
    <>
      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <Select value={selectedYear ? String(selectedYear) : ''} onValueChange={handleYearChange}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="All years" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All years</SelectItem>
            {years.map((y) => (
              <SelectItem key={y} value={String(y)}>{y}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={selectedMonth ? String(selectedMonth) : ''}
          onValueChange={(val) => setSelectedMonth(val ? Number(val) : null)}
        >
          <SelectTrigger className="w-36">
            <SelectValue placeholder="All months" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All months</SelectItem>
            {MONTH_NAMES.map((name, i) => (
              <SelectItem key={i + 1} value={String(i + 1)}>{name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {(selectedYear !== null || selectedMonth !== null) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => { setSelectedYear(null); setSelectedMonth(null) }}
          >
            Clear filters
          </Button>
        )}

        <span className="text-sm text-muted-foreground ml-auto">
          {filtered.length} photo{filtered.length !== 1 ? 's' : ''}
        </span>

        <Button onClick={() => setUploadOpen(true)}>
          + Upload photo
        </Button>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <span className="text-4xl">📭</span>
          <p className="mt-3 text-sm">No photos match the selected filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
          {filtered.map((photo) => (
            <PhotoAdminCard key={photo.id} photo={photo} />
          ))}
        </div>
      )}

      <UploadModal open={uploadOpen} onClose={() => setUploadOpen(false)} />
    </>
  )
}
