'use client'

import { useCallback, useEffect } from 'react'
import Image from 'next/image'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

import type { GalleryPhoto } from '@/app/photography/types'

interface PhotoLightboxProps {
  photos: GalleryPhoto[]
  /** Index of the open photo, or null when closed. */
  index: number | null
  onIndexChange: (index: number | null) => void
}

const roundButton =
  'flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60'

/**
 * Full-screen photo viewer: page blurred under a 90% black tint, the photo large,
 * and back / forward / close controls in a bar at the bottom. Arrow keys also step.
 */
export function PhotoLightbox({ photos, index, onIndexChange }: PhotoLightboxProps) {
  const count = photos.length
  const photo = index === null ? null : photos[index]

  const step = useCallback(
    (delta: number) => {
      if (index === null || count === 0) return
      onIndexChange((index + delta + count) % count)
    },
    [index, count, onIndexChange]
  )

  useEffect(() => {
    if (index === null || count < 2) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') step(1)
      if (event.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, count, step])

  return (
    <DialogPrimitive.Root open={photo !== null} onOpenChange={(open) => !open && onIndexChange(null)}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 p-4 outline-none md:p-8 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
          onClick={(event) => {
            // Clicking the empty dark area around the photo closes the viewer.
            if (event.target === event.currentTarget) onIndexChange(null)
          }}
        >
          <DialogPrimitive.Title className="sr-only">{photo?.alt ?? 'Photo'}</DialogPrimitive.Title>

          {photo && (
            <div className="relative h-[min(78vh,90vw)] w-[min(92vw,1400px)]">
              <Image
                key={photo.src}
                src={photo.preview}
                alt={photo.alt}
                fill
                priority
                sizes="92vw"
                className="animate-in fade-in-0 object-contain duration-300"
              />
            </div>
          )}

          <div className="flex w-[min(92vw,1400px)] items-center justify-between gap-4 text-white">
            <div className="min-w-0">
              <p className="truncate text-[15px] font-medium capitalize">{photo?.alt}</p>
              {count > 1 && index !== null && (
                <p className="text-[13px] text-white/60">
                  {index + 1} of {count}
                </p>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {count > 1 && (
                <>
                  <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className={roundButton}>
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button type="button" onClick={() => step(1)} aria-label="Next photo" className={roundButton}>
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
              <DialogPrimitive.Close aria-label="Close photo" className={roundButton}>
                <X className="h-5 w-5" />
              </DialogPrimitive.Close>
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
