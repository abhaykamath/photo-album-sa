'use client'

import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { MonthGroup, MONTH_NAMES, MONTH_VIBES } from '@/lib/types'

const ACCENT_COLORS = [
  '#FF6B6B', '#4ECDC4', '#FFE66D', '#C9B8FF',
  '#A8E6CF', '#FF8FAB', '#FF6B6B', '#4ECDC4',
  '#FFE66D', '#C9B8FF', '#A8E6CF', '#FF8FAB',
]

interface Props {
  group: MonthGroup
  index: number
}

export default function MonthCard({ group, index }: Props) {
  const accent = ACCENT_COLORS[(group.month - 1) % ACCENT_COLORS.length]
  const href = `/${group.year}/${String(group.month).padStart(2, '0')}`
  const monthName = MONTH_NAMES[group.month - 1]
  const vibe = MONTH_VIBES[group.month]

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ delay: index * 0.08, duration: 0.5 }}
    >
      <Link href={href} className="block group">
        <div
          className="relative overflow-hidden rounded-2xl shadow-lg transition-shadow group-hover:shadow-2xl"
          style={{ border: `4px solid ${accent}` }}
        >
          {/* cover photo */}
          <div className="relative" style={{ paddingBottom: '75%' }}>
            <Image
              src={group.cover_photo.public_url}
              alt={`${monthName} ${group.year}`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {/* overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
          </div>

          {/* info strip */}
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <div
              className="inline-block px-2 py-0.5 rounded-full text-xs font-bold text-gray-800 mb-1"
              style={{ background: accent }}
            >
              {group.year}
            </div>
            <h3
              className="text-white font-bold text-2xl leading-none"
              style={{ fontFamily: 'var(--font-caveat)' }}
            >
              {monthName}
            </h3>
            <p className="text-white/80 text-xs mt-0.5">{vibe}</p>
          </div>

          {/* photo count badge */}
          <div
            className="absolute top-3 right-3 rounded-full w-9 h-9 flex items-center justify-center text-xs font-bold text-gray-800 shadow"
            style={{ background: accent }}
          >
            {group.photos.length}
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
