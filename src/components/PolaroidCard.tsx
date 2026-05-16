'use client'

import Image from 'next/image'
import { motion } from 'framer-motion'
import { Photo, MONTH_NAMES } from '@/lib/types'

const TILTS = [-2.5, 1.8, -1.2, 2.8, -0.8]

interface Props {
  photo: Photo
  index?: number
  priority?: boolean
  onClick?: () => void
}

function formatDate(taken_at: string | null, month: number, year: number): string {
  if (taken_at) {
    return new Date(taken_at).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }
  return `${MONTH_NAMES[month - 1]} ${year}`
}

function formatTime(taken_at: string | null): string | null {
  if (!taken_at) return null
  return new Date(taken_at).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
}

export default function PolaroidCard({ photo, index = 0, priority = false, onClick }: Props) {
  const tilt   = TILTS[index % TILTS.length]
  const date   = formatDate(photo.taken_at, photo.month, photo.year)
  const time   = formatTime(photo.taken_at)
  const note   = photo.note ?? photo.caption

  return (
    <motion.article
      className="cursor-pointer"
      style={{ rotate: tilt }}
      initial={{ opacity: 0, y: 28, rotate: tilt - 6 }}
      animate={{ opacity: 1, y: 0, rotate: tilt }}
      transition={{ delay: index * 0.07, type: 'spring', stiffness: 180, damping: 20 }}
      whileHover={{ scale: 1.06, rotate: 0, zIndex: 20 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
    >
      {/* polaroid frame */}
      <div
        className="bg-white select-none"
        style={{
          padding: '10px 10px 0 10px',
          boxShadow: '3px 5px 18px rgba(0,0,0,0.16)',
          width: 230,
        }}
      >
        {/* tape strip */}
        <div className="tape" />

        {/* photo */}
        <div className="relative overflow-hidden bg-gray-100" style={{ height: 210 }}>
          <Image
            src={photo.public_url}
            alt={note ?? `${date} memory`}
            fill
            sizes="230px"
            className="object-cover"
            priority={priority}
          />

          {/* favorite star badge */}
          {photo.is_favorite && (
            <span
              className="absolute top-2 right-2 text-base leading-none"
              style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.4))' }}
            >
              ⭐
            </span>
          )}
        </div>

        {/* metadata strip */}
        <div className="py-3 px-1 space-y-0.5">
          {/* note / caption */}
          <p
            className="text-gray-700 leading-snug text-center"
            style={{ fontFamily: 'var(--font-caveat)', fontSize: '1.05rem', minHeight: '1.4rem' }}
          >
            {note ?? <span className="text-gray-300">no note yet</span>}
          </p>

          {/* divider */}
          <div className="h-px bg-gray-100 my-1.5" />

          {/* date + time */}
          <div className="flex items-center gap-1 text-gray-400" style={{ fontFamily: 'var(--font-caveat)', fontSize: '0.82rem' }}>
            <span>📅</span>
            <span>{date}</span>
            {time && <span className="text-gray-300">· {time}</span>}
          </div>

          {/* location */}
          <div
            className="flex items-center gap-1"
            style={{ fontFamily: 'var(--font-caveat)', fontSize: '0.82rem' }}
          >
            <span>📍</span>
            <span className={photo.location ? 'text-gray-400' : 'text-gray-200'}>
              {photo.location ?? 'somewhere special'}
            </span>
          </div>
        </div>
      </div>
    </motion.article>
  )
}
