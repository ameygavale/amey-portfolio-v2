'use client'

import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'

import { trackEvent } from '@/lib/analytics'

interface HeroSectionProps {
  site: {
    name: string
    shortName?: string
    tagline: string
    hook: string
    description: string
    github: string
    linkedin: string
    location: string
    headshotUrl: string
    phone: string
  }
}

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
}

export function HeroSection({ site }: HeroSectionProps) {
  return (
    <section id="hero" className="relative bg-background pb-20 pt-20 text-foreground md:pb-28 md:pt-28">
      <div className="container mx-auto flex max-w-5xl flex-col items-center px-6 text-center">
        <motion.p
          className="text-[17px] font-semibold text-muted-foreground md:text-[21px]"
          {...fadeUp}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          {site.tagline}
        </motion.p>

        <motion.h1
          className="mt-3 text-[44px] font-semibold leading-[1.05] tracking-[-0.03em] text-foreground md:text-[80px]"
          {...fadeUp}
          transition={{ delay: 0.05, duration: 0.7, ease: 'easeOut' }}
        >
          {site.name}
        </motion.h1>

        <motion.p
          className="mt-5 max-w-2xl text-[21px] leading-snug text-muted-foreground md:text-[28px] md:leading-[1.2]"
          {...fadeUp}
          transition={{ delay: 0.12, duration: 0.7, ease: 'easeOut' }}
        >
          {site.hook}
        </motion.p>

        <motion.div
          className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3"
          {...fadeUp}
          transition={{ delay: 0.2, duration: 0.6, ease: 'easeOut' }}
        >
          <Link
            href="/resumes"
            onClick={() => trackEvent({ name: 'resume_download' })}
            className="inline-flex h-11 items-center gap-1.5 rounded-full bg-primary px-6 text-[17px] text-primary-foreground transition hover:brightness-110"
          >
            Download resume
            <ChevronRight className="h-4 w-4" />
          </Link>
          <Link href="/#projects" className="apple-link">
            See my work
            <ChevronRight className="h-4 w-4" />
          </Link>
        </motion.div>

        <motion.div
          className="mt-14 w-full max-w-[380px] md:mt-16"
          initial={{ opacity: 0, y: 30, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.25, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[2rem] bg-card">
            <Image
              src={site.headshotUrl}
              alt={`Portrait of ${site.name}`}
              fill
              className="object-cover"
              sizes="(min-width: 768px) 380px, 80vw"
              priority
            />
          </div>
        </motion.div>

        <motion.div
          className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[15px] text-muted-foreground"
          {...fadeUp}
          transition={{ delay: 0.35, duration: 0.6, ease: 'easeOut' }}
        >
          <span>{site.location}</span>
          <a href={site.github} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">
            GitHub
          </a>
          <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">
            LinkedIn
          </a>
        </motion.div>
      </div>
    </section>
  )
}
