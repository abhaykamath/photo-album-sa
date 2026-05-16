'use client'

import Image from 'next/image'
import { motion } from 'framer-motion'
import { Photo } from '@/lib/types'

// Desktop: scattered absolute positions
const DESKTOP = [
  { x: -155, y: -55,  rotate: -8,  scale: 1.0,  delay: 0.0  },
  { x:   55, y: -85,  rotate:  5,  scale: 1.08, delay: 0.12 },
  { x: -210, y:  85,  rotate: -3,  scale: 0.95, delay: 0.22 },
  { x:  135, y:  65,  rotate:  9,  scale: 1.02, delay: 0.32 },
]

// Mobile: two rows of two, slight static tilt
const MOBILE_TILTS = [-4, 3, -2, 5]

interface Props {
  photos: Photo[]
}

function Polaroid({ photo, priority }: { photo: Photo; priority?: boolean }) {
  return (
    <div className="bg-white shadow-xl" style={{ padding: '8px 8px 32px 8px' }}>
      <div className="relative overflow-hidden bg-gray-100" style={{ height: 130 }}>
        <Image
          src={photo.public_url}
          alt={photo.caption ?? 'memory'}
          fill
          sizes="(max-width: 640px) 40vw, 190px"
          className="object-cover"
          priority={priority}
        />
      </div>
    </div>
  )
}

export default function FloatingPhotoCluster({ photos }: Props) {
  const slots = photos.slice(0, 4)

  return (
    <>
      {/* ── Mobile: 2×2 grid with static tilts ─────────────── */}
      <div className="sm:hidden grid grid-cols-2 gap-4 px-6 mb-2">
        {slots.map((photo, i) => (
          <motion.div
            key={photo.id}
            style={{ rotate: MOBILE_TILTS[i] }}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1, type: 'spring', stiffness: 200, damping: 20 }}
            whileHover={{ scale: 1.05, rotate: 0 }}
          >
            <Polaroid photo={photo} priority={i === 0} />
          </motion.div>
        ))}
      </div>

      {/* ── Desktop: floating scattered cluster ─────────────── */}
      <div
        className="hidden sm:flex relative items-center justify-center"
        style={{ height: 380 }}
      >
        {slots.map((photo, i) => {
          const pos = DESKTOP[i]
          return (
            <motion.div
              key={photo.id}
              className="absolute"
              style={{ x: pos.x, y: pos.y }}
              initial={{ opacity: 0, scale: 0.4, rotate: pos.rotate - 15, y: pos.y + 80 }}
              animate={{
                opacity: 1,
                scale: pos.scale,
                rotate: pos.rotate,
                y: [pos.y, pos.y - 7, pos.y],
              }}
              transition={{
                opacity: { delay: pos.delay, duration: 0.5 },
                scale:   { delay: pos.delay, duration: 0.6, type: 'spring', stiffness: 200, damping: 18 },
                rotate:  { delay: pos.delay, duration: 0.6, type: 'spring', stiffness: 180, damping: 16 },
                y: {
                  delay: pos.delay + 0.7,
                  duration: 3 + i * 0.4,
                  repeat: Infinity,
                  repeatType: 'mirror',
                  ease: 'easeInOut',
                },
              }}
              whileHover={{
                scale: pos.scale + 0.12,
                rotate: 0,
                zIndex: 30,
                transition: { type: 'spring', stiffness: 300, damping: 18 },
              }}
            >
              <div className="bg-white shadow-2xl" style={{ padding: '10px 10px 40px 10px', width: 190 }}>
                <div className="relative overflow-hidden bg-gray-100" style={{ height: 170 }}>
                  <Image
                    src={photo.public_url}
                    alt={photo.caption ?? 'memory'}
                    fill
                    sizes="190px"
                    className="object-cover"
                    priority={i === 0}
                  />
                </div>
                {photo.caption && (
                  <p
                    className="text-center text-gray-500 mt-1 leading-tight"
                    style={{ fontFamily: 'var(--font-caveat)', fontSize: '0.95rem' }}
                  >
                    {photo.caption}
                  </p>
                )}
              </div>
            </motion.div>
          )
        })}
      </div>
    </>
  )
}
