'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'

import type { GalleryPhoto } from '@/app/photography/types'
import { PhotoLightbox } from '@/components/photography/photo-lightbox'
import { SectionHeader } from '@/components/ui/section-header'

interface VisionLabSectionProps {
  photos: GalleryPhoto[]
}

// Mosaic slots on desktop: first photo is the hero tile, the rest stack beside it.
const TILE_CLASSES = ['md:col-span-2 md:row-span-2', 'md:col-span-2', 'md:col-span-2']

function FeaturedPhoto({
  photo,
  index,
  onSelect,
}: {
  photo: GalleryPhoto
  index: number
  onSelect: (index: number) => void
}) {
  const [loaded, setLoaded] = useState(false)

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(index)}
      aria-label={`Open photo: ${photo.alt}`}
      className={`group relative min-h-[260px] overflow-hidden rounded-[1.375rem] bg-card text-left ${TILE_CLASSES[index] ?? ''}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ delay: index * 0.08, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
    >
      {!loaded && <div className="absolute inset-0 animate-pulse bg-card" aria-hidden="true" />}
      <Image
        src={photo.preview}
        alt={photo.alt}
        fill
        sizes={index === 0 ? '(max-width: 768px) 100vw, 50vw' : '(max-width: 768px) 100vw, 25vw'}
        onLoad={() => setLoaded(true)}
        className={`object-cover transition-[transform,opacity] duration-700 ease-out group-hover:scale-[1.03] ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
      <span className="pointer-events-none absolute bottom-4 left-4 rounded-full bg-white/85 px-3 py-1 text-[13px] font-medium capitalize text-neutral-900 opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
        {photo.alt}
      </span>
    </motion.button>
  )
}

export function VisionLabSection({ photos }: VisionLabSectionProps) {
  const featured = photos.slice(0, TILE_CLASSES.length)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  return (
    <section id="vision-lab" className="relative py-20">
      <div className="container mx-auto px-4">
        <SectionHeader
          module="Vision"
          title="How I see the world"
          description="Photography keeps my eye sharp for the details machines miss."
        >
          <Link href="/photography" className="apple-link">
            Full gallery
            <ChevronRight className="h-4 w-4" />
          </Link>
        </SectionHeader>

        <div className="grid auto-rows-[260px] grid-cols-1 gap-4 md:auto-rows-[300px] md:grid-cols-4">
          {featured.map((photo, index) => (
            <FeaturedPhoto key={photo.src} photo={photo} index={index} onSelect={setActiveIndex} />
          ))}
        </div>
      </div>

      <PhotoLightbox photos={featured} index={activeIndex} onIndexChange={setActiveIndex} />
    </section>
  )
}
