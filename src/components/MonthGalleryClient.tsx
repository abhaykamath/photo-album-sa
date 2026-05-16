'use client'

import { useState } from 'react'
import PolaroidCard from './PolaroidCard'
import LightboxModal from './LightboxModal'
import { Photo } from '@/lib/types'

interface Props {
  photos: Photo[]
}

export default function MonthGalleryClient({ photos }: Props) {
  const [active, setActive] = useState<Photo | null>(null)

  const activeIdx = active ? photos.findIndex((p) => p.id === active.id) : -1
  const prev = activeIdx > 0 ? () => setActive(photos[activeIdx - 1]) : undefined
  const next = activeIdx < photos.length - 1 ? () => setActive(photos[activeIdx + 1]) : undefined

  return (
    <>
      <div className="flex flex-wrap gap-10 justify-center py-10">
        {photos.map((photo, i) => (
          <PolaroidCard
            key={photo.id}
            photo={photo}
            index={i}
            priority={i < 3}
            onClick={() => setActive(photo)}
          />
        ))}
      </div>

      <LightboxModal
        photo={active}
        onClose={() => setActive(null)}
        onPrev={prev}
        onNext={next}
      />
    </>
  )
}
