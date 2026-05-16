'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

interface Props {
  totalPhotos: number
  totalMonths: number
}

function useCountUp(target: number, duration = 1200) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (target === 0) return
    const start = Date.now()
    const tick = () => {
      const elapsed = Date.now() - start
      const progress = Math.min(elapsed / duration, 1)
      // ease out
      setCount(Math.floor(target * (1 - Math.pow(1 - progress, 3))))
      if (progress < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [target, duration])
  return count
}

export default function StatsBar({ totalPhotos, totalMonths }: Props) {
  const [days, setDays] = useState(0)

  useEffect(() => {
    const start = new Date(process.env.NEXT_PUBLIC_RELATIONSHIP_START ?? '2024-01-01')
    const diff = Math.floor((Date.now() - start.getTime()) / 86_400_000)
    setDays(diff)
  }, [])

  const animatedDays   = useCountUp(days)
  const animatedPhotos = useCountUp(totalPhotos)

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.8, duration: 0.6 }}
      className="text-center"
    >
      <p
        className="text-gray-500 leading-relaxed"
        style={{ fontFamily: 'var(--font-caveat)', fontSize: '1.5rem' }}
      >
        <span className="text-[var(--coral)] font-semibold">{animatedDays} days</span>
        {' '}of us ·{' '}
        <span className="text-[var(--sky)] font-semibold">{totalMonths} months</span>
        {' '}of chaos ·{' '}
        <span className="text-[var(--pink)] font-semibold">{animatedPhotos} photos</span>
        {' '}saved forever 📸
      </p>
    </motion.div>
  )
}
