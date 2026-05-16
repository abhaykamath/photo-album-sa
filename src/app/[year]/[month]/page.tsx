import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getPhotosByMonth, getMonthGroups } from '@/lib/photos'
import { MONTH_NAMES, MONTH_VIBES } from '@/lib/types'
import Nav from '@/components/Nav'
import MonthGalleryClient from '@/components/MonthGalleryClient'

export const revalidate = 3600

interface Params {
  params: Promise<{ year: string; month: string }>
}

export async function generateStaticParams() {
  try {
    const groups = await getMonthGroups()
    return groups.map((g) => ({
      year: String(g.year),
      month: String(g.month).padStart(2, '0'),
    }))
  } catch {
    return []
  }
}

export default async function MonthPage({ params }: Params) {
  const { year: yearStr, month: monthStr } = await params
  const year = parseInt(yearStr)
  const month = parseInt(monthStr)

  if (isNaN(year) || isNaN(month) || month < 1 || month > 12) notFound()

  let photos: Awaited<ReturnType<typeof getPhotosByMonth>> = []
  try {
    photos = await getPhotosByMonth(year, month)
  } catch {
    notFound()
  }

  if (photos.length === 0) notFound()

  const monthName = MONTH_NAMES[month - 1]
  const vibe = MONTH_VIBES[month]

  return (
    <div className="flex-1">
      <Nav />

      <div className="max-w-5xl mx-auto px-4 py-12">
        {/* back link */}
        <Link
          href="/timeline"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[var(--coral)] mb-8 transition-colors"
        >
          ← Back to Timeline
        </Link>

        {/* header */}
        <div className="text-center mb-4">
          <span className="text-sm text-gray-400 font-medium uppercase tracking-widest">{year}</span>
          <h1
            className="text-6xl sm:text-8xl font-bold text-gray-800 leading-none"
            style={{ fontFamily: 'var(--font-caveat)' }}
          >
            {monthName}
          </h1>
          <p className="text-gray-500 text-lg mt-2">{vibe}</p>
          <p className="text-gray-400 text-sm mt-1">
            {photos.length} photo{photos.length !== 1 ? 's' : ''} · click any to open
          </p>
        </div>

        {/* gallery */}
        <MonthGalleryClient photos={photos} />
      </div>

    </div>
  )
}
