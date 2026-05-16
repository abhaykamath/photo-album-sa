'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase, getPublicUrl } from '@/lib/supabase'
import { Photo, MONTH_NAMES } from '@/lib/types'
import Nav from '@/components/Nav'

async function fetchRandom(): Promise<Photo | null> {
  if (!supabase) return null
  const { data, error } = await supabase.from('photos').select('*')
  if (error || !data || data.length === 0) return null
  const pick = data[Math.floor(Math.random() * data.length)]
  return { ...pick, public_url: getPublicUrl(pick.storage_path) }
}

const QUIPS = [
  'remember this one? 🥹',
  'throwback loading… 📼',
  'look at you two! 😍',
  "chef's kiss moment 🤌",
  'this lives rent-free in my heart 💭',
  'peak cuteness tbh 🌸',
  'okay this one hits different 🥺',
  'certified banger memory 🎉',
  'you were so cozy here 🧸',
  'i love this one so much 💕',
]

export default function RandomPage() {
  const [photo, setPhoto] = useState<Photo | null>(null)
  const [loading, setLoading] = useState(false)
  const [quip, setQuip] = useState('')
  const [key, setKey] = useState(0)

  const roll = useCallback(async () => {
    setLoading(true)
    const p = await fetchRandom()
    setPhoto(p)
    setQuip(QUIPS[Math.floor(Math.random() * QUIPS.length)])
    setKey((k) => k + 1)
    setLoading(false)
  }, [])

  return (
    <div className="flex-1">
      <Nav />

      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <h1
          className="text-6xl font-bold text-gray-800 mb-3"
          style={{ fontFamily: 'var(--font-caveat)' }}
        >
          Surprise Me 🎲
        </h1>
        <p className="text-gray-500 mb-10 text-lg">
          Hit the button. Get a random memory. No take-backs.
        </p>

        {/* Big roll button */}
        <button
          onClick={roll}
          disabled={loading}
          className="inline-flex items-center gap-3 px-8 py-4 rounded-full text-white text-xl font-bold shadow-xl transition-all active:scale-95 disabled:opacity-60 hover:-translate-y-1"
          style={{ background: 'var(--coral)', fontFamily: 'var(--font-caveat)' }}
        >
          {loading ? '✨ loading…' : '🎲 Roll a Memory'}
        </button>

        {/* Photo reveal */}
        <AnimatePresence mode="wait">
          {photo && (
            <motion.div
              key={key}
              initial={{ opacity: 0, scale: 0.8, rotate: -4 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              className="mt-14 inline-block"
            >
              {/* polaroid */}
              <div className="bg-white p-4 pb-14 shadow-2xl mx-auto" style={{ maxWidth: 360, position: 'relative' }}>
                <div className="tape" />

                <div className="relative overflow-hidden bg-gray-100" style={{ paddingBottom: '75%' }}>
                  <Image
                    src={photo.public_url}
                    alt={photo.caption ?? 'A surprise memory'}
                    fill
                    className="object-cover"
                    sizes="360px"
                  />
                </div>

                <p
                  className="absolute bottom-4 left-0 right-0 text-center text-gray-600 text-xl px-4"
                  style={{ fontFamily: 'var(--font-caveat)' }}
                >
                  {photo.caption ?? '♡'}
                </p>
              </div>

              {/* quip + meta */}
              <p
                className="mt-6 text-2xl text-gray-700"
                style={{ fontFamily: 'var(--font-caveat)' }}
              >
                {quip}
              </p>
              <p className="text-gray-400 text-sm mt-1">
                {MONTH_NAMES[photo.month - 1]} {photo.year}
              </p>

              <Link
                href={`/${photo.year}/${String(photo.month).padStart(2, '0')}`}
                className="inline-block mt-4 text-sm text-[var(--coral)] hover:underline"
              >
                See all photos from this month →
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  )
}
