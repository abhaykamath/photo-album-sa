'use client'

import { useState } from 'react'
import { Photo, MONTH_NAMES } from '@/lib/types'
import PhotoAdminCard from './PhotoAdminCard'
import UploadModal from './UploadModal'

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

  function handleYearChange(y: number | null) {
    setSelectedYear(y)
    setSelectedMonth(null)
  }

  return (
    <>
      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <select
          value={selectedYear ?? ''}
          onChange={(e) => handleYearChange(e.target.value ? Number(e.target.value) : null)}
          className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All years</option>
          {years.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>

        <select
          value={selectedMonth ?? ''}
          onChange={(e) => setSelectedMonth(e.target.value ? Number(e.target.value) : null)}
          className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All months</option>
          {MONTH_NAMES.map((name, i) => (
            <option key={i + 1} value={i + 1}>{name}</option>
          ))}
        </select>

        {(selectedYear !== null || selectedMonth !== null) && (
          <button
            onClick={() => { setSelectedYear(null); setSelectedMonth(null) }}
            className="text-sm text-gray-400 hover:text-gray-600"
          >
            Clear filters
          </button>
        )}

        <span className="text-sm text-gray-400 ml-auto">
          {filtered.length} photo{filtered.length !== 1 ? 's' : ''}
        </span>

        <button
          onClick={() => setUploadOpen(true)}
          className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          + Upload photo
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-300">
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
