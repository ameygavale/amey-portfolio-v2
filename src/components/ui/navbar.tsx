'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import { ThemeToggle } from '@/components/ui/theme-toggle'
import { SITE_CONFIG } from '@/lib/constants'

const NAV_ITEMS = [
  { label: 'Home', href: '/#hero' },
  { label: 'Skills', href: '/#skills' },
  { label: 'Experience', href: '/#experience' },
  { label: 'Projects', href: '/#projects' },
  { label: 'Vision Lab', href: '/#vision-lab' },
  { label: 'Education', href: '/#education' },
  { label: 'Contact', href: '/#contact' },
]

export function Navbar() {
  const pathname = usePathname()
  const [activeSection, setActiveSection] = useState('hero')

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    const sectionIds = NAV_ITEMS.filter((item) => item.href.startsWith('/#')).map((item) => item.href.slice(2))

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id)
          }
        })
      },
      {
        rootMargin: '-40% 0px -40% 0px',
        threshold: 0.2,
      }
    )

    sectionIds.forEach((id) => {
      const element = document.getElementById(id)
      if (element) {
        observer.observe(element)
      }
    })

    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '')
      if (hash) {
        setActiveSection(hash)
      } else {
        setActiveSection('hero')
      }
    }

    window.addEventListener('hashchange', handleHashChange)
    handleHashChange()

    return () => {
      observer.disconnect()
      window.removeEventListener('hashchange', handleHashChange)
    }
  }, [])

  const handleNavClick = (href: string) => {
    if (href.startsWith('/#')) {
      setActiveSection(href.slice(2))
    }
  }

  const getLinkClasses = (isActive: boolean) =>
    `whitespace-nowrap px-2.5 py-1 text-[12px] transition-colors duration-200 md:px-3 ${
      isActive ? 'text-foreground' : 'text-foreground/60 hover:text-foreground'
    }`

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/80 backdrop-blur-xl backdrop-saturate-150">
      <div className="container mx-auto max-w-5xl px-4">
        <div className="flex h-12 items-center justify-between gap-3">
          <Link href="/#hero" className="shrink-0 text-[14px] font-semibold tracking-tight text-foreground">
            {SITE_CONFIG.name}
          </Link>
          <div className="flex min-w-0 items-center overflow-x-auto">
            {NAV_ITEMS.filter((item) => item.label !== 'Home').map((item) => {
              const isAnchor = item.href.startsWith('/#')
              const isActive = isAnchor ? activeSection === item.href.slice(2) : pathname === item.href

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => handleNavClick(item.href)}
                  className={getLinkClasses(isActive)}
                >
                  {item.label}
                </Link>
              )
            })}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
          </div>
        </div>
      </div>
    </nav>
  )
}
