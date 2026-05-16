import Link from 'next/link'
import { getMonthGroups, getAllPhotos } from '@/lib/photos'
import StatsBar from '@/components/StatsBar'
import MonthCard from '@/components/MonthCard'
import Nav from '@/components/Nav'
import FloatingPhotoCluster from '@/components/FloatingPhotoCluster'
import BackgroundDoodles from '@/components/BackgroundDoodles'

export const revalidate = 3600

export default async function HomePage() {
  let groups:      Awaited<ReturnType<typeof getMonthGroups>> = []
  let totalPhotos = 0
  let heroPhotos:  Awaited<ReturnType<typeof getAllPhotos>>   = []

  try {
    ;[groups, heroPhotos] = await Promise.all([
      getMonthGroups(),
      getAllPhotos(),
    ])
    totalPhotos = heroPhotos.length
  } catch (err) {
    if (process.env.NODE_ENV === 'development') console.error('[home] fetch error:', err)
  }

  // Pick 4 spread across the collection for the hero cluster
  const clusterPhotos = heroPhotos.length >= 4
    ? [
        heroPhotos[0],
        heroPhotos[Math.floor(heroPhotos.length * 0.33)],
        heroPhotos[Math.floor(heroPhotos.length * 0.66)],
        heroPhotos[heroPhotos.length - 1],
      ]
    : heroPhotos

  const recentGroups = groups.slice(-4).reverse()

  return (
    <div className="relative flex-1">
      <BackgroundDoodles />
      <Nav />

      <main className="relative z-10">

        {/* ── Hero ─────────────────────────────────────── */}
        <section className="max-w-4xl mx-auto px-4 pt-10 pb-4 text-center">
          <h1
            className="font-bold text-gray-800 leading-none mb-2"
            style={{ fontFamily: 'var(--font-caveat)', fontSize: 'clamp(3.5rem, 10vw, 6rem)' }}
          >
            Shruti &amp; Abhay
          </h1>
          <p
            className="text-gray-400 mb-10"
            style={{ fontFamily: 'var(--font-caveat)', fontSize: '1.35rem' }}
          >
            our little scrapbook 🎞️
          </p>

          {/* floating photos or empty hint */}
          {clusterPhotos.length > 0
            ? <FloatingPhotoCluster photos={clusterPhotos} />
            : (
              <div className="h-56 flex items-center justify-center text-gray-300 text-lg"
                style={{ fontFamily: 'var(--font-caveat)' }}>
                photos loading soon ✨
              </div>
            )
          }
        </section>

        {/* ── Stats ────────────────────────────────────── */}
        <section className="max-w-2xl mx-auto px-4 py-6">
          <StatsBar totalPhotos={totalPhotos} totalMonths={groups.length} />
        </section>

        {/* ── Recent months ────────────────────────────── */}
        {recentGroups.length > 0 && (
          <section className="max-w-6xl mx-auto px-4 pt-6 pb-20">
            <p
              className="text-center text-gray-400 mb-8"
              style={{ fontFamily: 'var(--font-caveat)', fontSize: '1.5rem' }}
            >
              recent memories ↓
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recentGroups.map((g, i) => (
                <MonthCard key={`${g.year}-${g.month}`} group={g} index={i} />
              ))}
            </div>

            {groups.length > 4 && (
              <div className="text-center mt-10">
                <Link
                  href="/timeline"
                  className="text-gray-400 hover:text-[var(--coral)] transition-colors"
                  style={{ fontFamily: 'var(--font-caveat)', fontSize: '1.25rem' }}
                >
                  see all {groups.length} months →
                </Link>
              </div>
            )}
          </section>
        )}

        {/* ── Empty state ───────────────────────────────── */}
        {groups.length === 0 && (
          <section className="text-center py-24 text-gray-300">
            <p style={{ fontFamily: 'var(--font-caveat)', fontSize: '1.5rem' }}>
              photos coming soon ✨
            </p>
          </section>
        )}

      </main>

    </div>
  )
}
