'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

import { SectionHeader } from '@/components/ui/section-header'
import { cn } from '@/lib/utils'

interface ExperienceRole {
  company: string
  role: string
  startDate: string
  endDate: string
  location: string
  achievements: string[]
}

interface ExperienceSectionProps {
  roles: ExperienceRole[]
}

/** Where on screen a card has to cross to become active while scrolling (fraction of viewport height). */
const FOCUS_LINE = 0.4
/** How far the page must scroll after a click before scrolling takes over again (fraction of viewport height). */
const CLICK_RELEASE = 0.2

export function ExperienceSection({ roles }: ExperienceSectionProps) {
  const [scrolledIndex, setScrolledIndex] = useState(0)
  const [clickedIndex, setClickedIndex] = useState<number | null>(null)
  const clickScrollY = useRef(0)
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([])
  const listRef = useRef<HTMLDivElement | null>(null)

  // A click wins over scrolling until the visitor clearly scrolls away from where they clicked.
  const activeIndex = clickedIndex ?? scrolledIndex
  const activeRole = roles[activeIndex]

  const updateFromScroll = useCallback(() => {
    const list = listRef.current
    if (!list) return

    if (clickedIndex !== null) {
      if (Math.abs(window.scrollY - clickScrollY.current) < window.innerHeight * CLICK_RELEASE) return
      setClickedIndex(null)
    }

    // Only react while the role list is on screen, so the last role stays selected after leaving the section.
    const listBox = list.getBoundingClientRect()
    if (listBox.bottom < 0 || listBox.top > window.innerHeight) return

    const focusY = window.innerHeight * FOCUS_LINE
    let best = 0
    let bestDistance = Infinity
    cardRefs.current.forEach((card, index) => {
      if (!card) return
      const box = card.getBoundingClientRect()
      const distance = Math.abs(box.top + box.height / 2 - focusY)
      if (distance < bestDistance) {
        bestDistance = distance
        best = index
      }
    })
    setScrolledIndex(best)
  }, [clickedIndex])

  useEffect(() => {
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(updateFromScroll)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [updateFromScroll])

  const handleClick = (index: number) => {
    clickScrollY.current = window.scrollY
    setClickedIndex(index)
  }

  return (
    <section id="experience" className="container relative mx-auto px-4">
      <SectionHeader
        module="Experience"
        title="Experience"
        description="Leading autonomy projects from proof-of-concept to production deployments across agricultural, aerial, and automotive robotics domains."
      />

      <div className="grid gap-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.6fr)] md:gap-10">
        <div ref={listRef} className="flex flex-col gap-3">
          {roles.map((role, index) => {
            const isActive = index === activeIndex
            return (
              <button
                key={`${role.company}-${role.startDate}`}
                ref={(el) => {
                  cardRefs.current[index] = el
                }}
                type="button"
                aria-expanded={isActive}
                onClick={() => handleClick(index)}
                className={cn(
                  'w-full rounded-[1.25rem] px-6 text-left transition-[background-color,padding,box-shadow] duration-300',
                  isActive
                    ? 'bg-card py-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]'
                    : 'bg-transparent py-3.5 hover:bg-card/60'
                )}
              >
                <AnimatePresence initial={false}>
                  {isActive && (
                    <motion.div
                      key="meta"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="flex items-center justify-between pb-2 text-[13px] text-muted-foreground">
                        <span>
                          {role.startDate} – {role.endDate}
                        </span>
                        <span>{role.location}</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <p
                  className={cn(
                    'text-[17px] font-semibold tracking-[-0.01em] transition-colors',
                    isActive ? 'text-foreground' : 'truncate text-foreground/70'
                  )}
                >
                  {role.role}
                </p>
                <p className={cn('text-[15px] text-muted-foreground', !isActive && 'truncate')} title={role.company}>
                  {role.company}
                </p>

                {/* Phones: no room for a side panel, so the description opens inside the card. */}
                <AnimatePresence initial={false}>
                  {isActive && (
                    <motion.ul
                      key="details"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      className="space-y-2 overflow-hidden pt-3 text-[15px] leading-relaxed text-foreground/80 md:hidden"
                    >
                      {role.achievements.map((achievement) => (
                        <li key={achievement}>{achievement}</li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </button>
            )
          })}
        </div>

        {/* Desktop: description panel stays pinned beside the list while scrolling. */}
        <div className="hidden md:block">
          <div className="sticky top-24">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeRole.company}-${activeRole.startDate}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="panel space-y-5 p-8"
              >
                <div>
                  <p className="text-[15px] text-muted-foreground">
                    {activeRole.startDate} – {activeRole.endDate} · {activeRole.location}
                  </p>
                  <h3 className="mt-3 text-[28px] font-semibold leading-tight tracking-[-0.02em] text-foreground">
                    {activeRole.role}
                  </h3>
                  <p className="mt-1 text-[17px] text-muted-foreground">{activeRole.company}</p>
                </div>
                <ul className="space-y-3 text-[16px] leading-relaxed text-foreground/80">
                  {activeRole.achievements.map((achievement) => (
                    <li key={achievement} className="flex gap-3">
                      <span className="mt-[0.6em] h-1 w-1 flex-shrink-0 rounded-full bg-foreground/40" />
                      <span>{achievement}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
