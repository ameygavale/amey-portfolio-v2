'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react'

import { trackEvent } from '@/lib/analytics'
import { getEmbeddedVideoUrl, isHostedVideoUrl, resolveMediaUrl } from '@/lib/media'
import { cn } from '@/lib/utils'

interface ProjectVideoGridProps {
  videos: string[]
  projectTitle: string
  projectSlug: string
}

type VideoItem =
  | { kind: 'file'; src: string }
  | { kind: 'youtube'; id: string }
  | { kind: 'other'; src: string }

function toItem(raw: string): VideoItem {
  const resolved = resolveMediaUrl(raw)
  if (isHostedVideoUrl(resolved)) return { kind: 'file', src: resolved }
  const embed = getEmbeddedVideoUrl(raw)
  const id = embed?.match(/youtube\.com\/embed\/([^?&/]+)/)?.[1]
  if (id) return { kind: 'youtube', id }
  return { kind: 'other', src: embed ?? raw }
}

function formatDuration(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) return null
  const m = Math.floor(seconds / 60)
  const s = Math.round(seconds % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

/** One tile: first frame (or YouTube thumbnail), silent preview on hover, opens the player on click. */
function VideoTile({
  item,
  label,
  onOpen,
  onFail,
  className,
}: {
  item: VideoItem
  label: string
  onOpen: () => void
  onFail: () => void
  className?: string
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [duration, setDuration] = useState<string | null>(null)

  // Metadata can arrive before React attaches its handler, so also read it once on mount.
  useEffect(() => {
    const video = videoRef.current
    if (video && video.readyState >= 1) setDuration(formatDuration(video.duration))
  }, [])

  const startPreview = () => {
    const video = videoRef.current
    if (!video) return
    video.play().catch(() => {})
  }
  const stopPreview = () => {
    const video = videoRef.current
    if (!video) return
    video.pause()
    video.currentTime = 0.1
  }

  return (
    <button
      type="button"
      onClick={onOpen}
      onMouseEnter={startPreview}
      onMouseLeave={stopPreview}
      onFocus={startPreview}
      onBlur={stopPreview}
      aria-label={`Play ${label}`}
      className={cn(
        'group relative aspect-video w-full overflow-hidden rounded-[1.5rem] bg-card text-left',
        'transition duration-500 ease-out hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(0,0,0,0.12)]',
        className
      )}
    >
      {item.kind === 'file' && (
        <video
          ref={videoRef}
          src={`${item.src}#t=0.1`}
          muted
          loop
          playsInline
          preload="metadata"
          onLoadedMetadata={(e) => setDuration(formatDuration(e.currentTarget.duration))}
          onError={onFail}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      )}
      {item.kind === 'youtube' && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`https://i.ytimg.com/vi/${item.id}/hqdefault.jpg`}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      )}
      {item.kind === 'other' && <div className="h-full w-full bg-card" />}

      <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/85 text-neutral-900 backdrop-blur-md transition duration-300 group-hover:scale-110 group-hover:bg-white">
          <Play className="ml-0.5 h-5 w-5 fill-current" />
        </span>
      </span>

      <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-black/55 px-2.5 py-1 text-[12px] font-medium text-white backdrop-blur-md">
        {item.kind === 'youtube' ? 'YouTube' : duration ?? 'Video'}
      </span>
    </button>
  )
}

/** Full-size player shown in the dialog. */
function VideoPlayer({ item, title, projectSlug }: { item: VideoItem; title: string; projectSlug: string }) {
  useEffect(() => {
    trackEvent({
      name: 'video_play',
      data: { project: projectSlug, source: item.kind === 'file' ? 'local' : 'embed' },
    })
  }, [item, projectSlug])

  if (item.kind === 'file') {
    return (
      <video
        key={item.src}
        src={item.src}
        title={title}
        controls
        autoPlay
        playsInline
        className="h-full w-full bg-black object-contain"
      />
    )
  }
  const src =
    item.kind === 'youtube'
      ? `https://www.youtube-nocookie.com/embed/${item.id}?autoplay=1&rel=0`
      : item.src
  return (
    <iframe
      key={src}
      src={src}
      title={title}
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
      className="h-full w-full bg-black"
    />
  )
}

export function ProjectVideoGrid({ videos, projectTitle, projectSlug }: ProjectVideoGridProps) {
  const [failed, setFailed] = useState<Set<string>>(() => new Set())
  // Clips that fail to load are dropped so the grid never shows an empty tile.
  const sources = videos.filter((v) => !failed.has(v))
  const items = sources.map(toItem)
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const count = items.length

  const step = useCallback(
    (delta: number) => setOpenIndex((i) => (i === null ? i : (i + delta + count) % count)),
    [count]
  )

  useEffect(() => {
    if (openIndex === null || count < 2) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openIndex, count, step])

  const label = (i: number) => `${projectTitle}, video ${i + 1}`

  if (count === 0) return null

  return (
    <>
      <div className={cn('grid gap-4', count > 1 && 'sm:grid-cols-2', count > 2 && 'lg:grid-cols-2')}>
        {items.map((item, i) => (
          <VideoTile
            key={sources[i]}
            item={item}
            label={label(i)}
            onOpen={() => setOpenIndex(i)}
            onFail={() => setFailed((prev) => new Set(prev).add(sources[i]))}
            // An odd last tile spans the full row so the grid never ends with a gap.
            className={count > 1 && count % 2 === 1 && i === count - 1 ? 'sm:col-span-2' : undefined}
          />
        ))}
      </div>

      <DialogPrimitive.Root open={openIndex !== null} onOpenChange={(open) => !open && setOpenIndex(null)}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
          <DialogPrimitive.Content
            className="fixed left-1/2 top-1/2 z-50 w-[min(92vw,1280px)] -translate-x-1/2 -translate-y-1/2 outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
            aria-describedby={undefined}
          >
            <DialogPrimitive.Title className="sr-only">
              {openIndex !== null ? label(openIndex) : projectTitle}
            </DialogPrimitive.Title>

            <div className="aspect-video w-full overflow-hidden rounded-[1.25rem] bg-black">
              {openIndex !== null && (
                <VideoPlayer item={items[openIndex]} title={label(openIndex)} projectSlug={projectSlug} />
              )}
            </div>

            <div className="mt-4 flex items-center justify-between text-white">
              <span className="text-[14px] text-white/70">
                {openIndex !== null && count > 1 ? `${openIndex + 1} of ${count}` : ''}
              </span>
              <div className="flex items-center gap-2">
                {count > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => step(-1)}
                      aria-label="Previous video"
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/25"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => step(1)}
                      aria-label="Next video"
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/25"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
                <DialogPrimitive.Close
                  aria-label="Close video"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/25"
                >
                  <X className="h-5 w-5" />
                </DialogPrimitive.Close>
              </div>
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </>
  )
}
