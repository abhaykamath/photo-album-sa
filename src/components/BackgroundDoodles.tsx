'use client'

import { motion } from 'framer-motion'

const DOODLES = [
  { emoji: '💕', x: '8%',  y: '12%', size: 28, duration: 4.2, delay: 0    },
  { emoji: '⭐', x: '88%', y: '8%',  size: 22, duration: 5.1, delay: 0.6  },
  { emoji: '📸', x: '92%', y: '55%', size: 26, duration: 3.8, delay: 1.2  },
  { emoji: '✨', x: '5%',  y: '70%', size: 20, duration: 4.7, delay: 0.9  },
  { emoji: '🎞️', x: '15%', y: '88%', size: 24, duration: 5.5, delay: 0.3  },
  { emoji: '💖', x: '80%', y: '82%', size: 30, duration: 4.0, delay: 1.5  },
  { emoji: '🌸', x: '50%', y: '5%',  size: 20, duration: 6.0, delay: 0.7  },
  { emoji: '✈️', x: '72%', y: '20%', size: 22, duration: 4.5, delay: 2.0  },
]

export default function BackgroundDoodles() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
      {DOODLES.map((d, i) => (
        <motion.span
          key={i}
          className="absolute select-none"
          style={{ left: d.x, top: d.y, fontSize: d.size, opacity: 0.18 }}
          animate={{ y: [0, -10, 0], rotate: [-4, 4, -4] }}
          transition={{
            duration: d.duration,
            delay: d.delay,
            repeat: Infinity,
            repeatType: 'mirror',
            ease: 'easeInOut',
          }}
        >
          {d.emoji}
        </motion.span>
      ))}
    </div>
  )
}
