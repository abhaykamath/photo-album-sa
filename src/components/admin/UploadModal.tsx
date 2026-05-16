'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { MONTH_NAMES } from '@/lib/types'
import { uploadPhoto } from '@/app/admin/actions'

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

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const fd = new FormData(e.currentTarget)
    const result = await uploadPhoto(fd)
    setLoading(false)
    if (result.error) { setError(result.error); return }
    formRef.current?.reset()
    setFileName(null)
    onClose()
    router.refresh()
  }

  function handleClose() {
    if (loading) return
    setError(null)
    setFileName(null)
    formRef.current?.reset()
    onClose()
  }

  const currentYear = new Date().getFullYear()

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={handleClose}
          />

          {/* Modal */}
          <motion.div
            className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
            initial={{ scale: 0.95, y: 10 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 10 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-base font-semibold text-gray-800">Upload new photo</h2>
                <button
                  onClick={handleClose}
                  className="text-gray-400 hover:text-gray-600 text-xl leading-none"
                >
                  ×
                </button>
              </div>

              <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
                {/* File picker */}
                <label className="block">
                  <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center cursor-pointer hover:border-blue-300 transition-colors">
                    <span className="text-2xl">📸</span>
                    <p className="mt-2 text-sm text-gray-500">
                      {fileName ?? 'Click to choose a photo'}
                    </p>
                    <p className="text-xs text-gray-300 mt-1">JPG, PNG, HEIC, WEBP</p>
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
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Year *</label>
                    <input
                      name="year"
                      type="number"
                      defaultValue={currentYear}
                      min={2000}
                      max={2100}
                      required
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Month *</label>
                    <select
                      name="month"
                      required
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {MONTH_NAMES.map((name, i) => (
                        <option key={i + 1} value={i + 1}>{name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Note */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Note</label>
                  <input
                    name="note"
                    type="text"
                    placeholder="A short memory caption…"
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Caption */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Caption</label>
                  <input
                    name="caption"
                    type="text"
                    placeholder="Longer description (optional)"
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Date & time */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Date &amp; time taken</label>
                  <input
                    name="taken_at"
                    type="datetime-local"
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Location */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Location</label>
                  <input
                    name="location"
                    type="text"
                    placeholder="e.g. Goa, India"
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Sort order + Favorite */}
                <div className="grid grid-cols-2 gap-3 items-end">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Sort order</label>
                    <input
                      name="sort_order"
                      type="number"
                      defaultValue={0}
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer pb-2">
                    <input name="is_favorite" type="checkbox" className="w-4 h-4 accent-blue-600" />
                    <span className="text-sm text-gray-600">Mark as favorite ⭐</span>
                  </label>
                </div>

                {error && (
                  <p className="text-sm text-red-500 bg-red-50 rounded-lg px-3 py-2">{error}</p>
                )}

                <div className="flex gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleClose}
                    disabled={loading}
                    className="flex-1 py-2.5 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
                  >
                    {loading ? 'Uploading…' : 'Upload'}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
