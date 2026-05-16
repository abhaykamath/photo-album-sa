import { getMonthGroups } from '@/lib/photos'
import MonthCard from '@/components/MonthCard'
import Nav from '@/components/Nav'

export const revalidate = 3600

export default async function TimelinePage() {
  let groups: Awaited<ReturnType<typeof getMonthGroups>> = []

  try {
    groups = await getMonthGroups()
  } catch (err) {
    if (process.env.NODE_ENV === 'development') console.error('[timeline] fetch error:', err)
  }

  // Group by year for year headers
  const byYear = groups.reduce<Record<number, typeof groups>>((acc, g) => {
    if (!acc[g.year]) acc[g.year] = []
    acc[g.year].push(g)
    return acc
  }, {})

  const years = Object.keys(byYear)
    .map(Number)
    .sort((a, b) => b - a) // newest year first

  return (
    <div className="flex-1">
      <Nav />

      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* header */}
        <div className="text-center mb-14">
          <h1
            className="text-5xl sm:text-7xl font-bold text-gray-800 mb-3"
            style={{ fontFamily: 'var(--font-caveat)' }}
          >
            Our Timeline 📖
          </h1>
          <p className="text-gray-500 text-lg">Every month, a new chapter.</p>
        </div>

        {groups.length === 0 && (
          <div className="text-center py-24 text-gray-400">
            <div className="text-6xl mb-4">🌱</div>
            <p className="text-xl" style={{ fontFamily: 'var(--font-caveat)' }}>
              No memories uploaded yet — check back soon!
            </p>
          </div>
        )}

        {years.map((year) => (
          <div key={year} className="mb-16">
            {/* year divider */}
            <div className="flex items-center gap-4 mb-8">
              <div className="flex-1 h-px bg-gray-200" />
              <span
                className="text-3xl font-bold text-gray-400"
                style={{ fontFamily: 'var(--font-caveat)' }}
              >
                {year}
              </span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {byYear[year].map((g, i) => (
                <MonthCard key={`${g.year}-${g.month}`} group={g} index={i} />
              ))}
            </div>
          </div>
        ))}
      </div>

    </div>
  )
}
