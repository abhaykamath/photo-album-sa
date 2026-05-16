'use client'

import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { useEffect } from 'react'
import { Photo } from '@/lib/types'

interface Props {
  photo: Photo | null
  onClose: () => void
  onPrev?: () => void
  onNext?: () => void
}

export default function LightboxModal({ photo, onClose, onPrev, onNext }: Props) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') onPrev?.()
      if (e.key === 'ArrowRight') onNext?.()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose, onPrev, onNext])

  return (
    <AnimatePresence>
      {photo && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />

          <motion.div
            className="relative z-10 max-w-3xl w-full"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-white p-3 pb-12 shadow-2xl" style={{ position: 'relative' }}>
              <div className="relative" style={{ paddingBottom: '66%' }}>
                <Image
                  src={photo.public_url}
                  alt={photo.caption ?? 'Memory'}
                  fill
                  className="object-contain"
                  sizes="(max-width: 768px) 100vw, 768px"
                />
              </div>
              {photo.caption && (
                <p
                  className="absolute bottom-3 left-0 right-0 text-center text-gray-600 text-xl"
                  style={{ fontFamily: 'var(--font-caveat)' }}
                >
                  {photo.caption}
                </p>
              )}
            </div>

            {/* nav arrows */}
            {onPrev && (
              <button
                onClick={onPrev}
                className="absolute -left-12 top-1/2 -translate-y-1/2 text-white text-3xl hover:scale-110 transition-transform"
              >
                ←
              </button>
            )}
            {onNext && (
              <button
                onClick={onNext}
                className="absolute -right-12 top-1/2 -translate-y-1/2 text-white text-3xl hover:scale-110 transition-transform"
              >
                →
              </button>
            )}
          </motion.div>

          {/* close */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white text-2xl z-10 hover:scale-110 transition-transform"
          >
            ✕
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
