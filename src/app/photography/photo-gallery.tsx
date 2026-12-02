'use client'

import Image from 'next/image'
import { useState } from 'react'

import { PhotoLightbox } from '@/components/photography/photo-lightbox'

import type { GalleryPhoto } from './types'

type PhotoGalleryProps = {
  photos: GalleryPhoto[]
}

function GalleryImage({
  src,
  alt,
  priority = false,
  sizes,
  className
}: {
  src: string
  alt: string
  priority?: boolean
  sizes: string
  className?: string
}) {
  const [loaded, setLoaded] = useState(false)

  return (
    <>
      {!loaded && <div className="absolute inset-0 animate-pulse bg-muted" aria-hidden="true" />}
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        loading={priority ? undefined : 'lazy'}
        sizes={sizes}
        onLoad={() => setLoaded(true)}
        className={`${className ?? ''} transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </>
  )
}

export function PhotoGallery({ photos }: PhotoGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  return (
    <>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((photo, index) => (
          <div key={photo.src} className="group relative aspect-[4/3] overflow-hidden rounded-lg border bg-muted">
            <GalleryImage
              src={photo.thumb}
              alt={photo.alt}
              priority={index < 3}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105 group-focus-within:scale-105"
            />
            <div className="pointer-events-none absolute inset-0 bg-black/60 opacity-0 transition-opacity duration-300 group-hover:opacity-60 group-focus-within:opacity-60" />
            <button
              type="button"
              onClick={() => setActiveIndex(index)}
              className="absolute inset-x-4 bottom-4 rounded-full bg-white/90 px-4 py-2 text-sm font-medium text-gray-900 opacity-0 shadow-md transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100"
              aria-label={`Preview ${photo.alt}`}
            >
              Preview
            </button>
          </div>
        ))}
      </div>

      <PhotoLightbox photos={photos} index={activeIndex} onIndexChange={setActiveIndex} />
    </>
  )
}
