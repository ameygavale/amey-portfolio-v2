import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

interface SectionHeaderProps {
  module: string
  title: string
  description?: string
  className?: string
  children?: ReactNode
}

export function SectionHeader({
  module,
  title,
  description,
  className,
  children
}: SectionHeaderProps) {
  // When the eyebrow just repeats the title, show only the title (Apple-style headers are short).
  const showEyebrow = module.trim().toLowerCase() !== title.trim().toLowerCase()

  return (
    <div
      className={cn(
        'mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between',
        className
      )}
    >
      <div className="max-w-3xl space-y-3">
        {showEyebrow && <span className="module-label">{module}</span>}
        <h2 className="text-[40px] font-semibold leading-[1.08] tracking-[-0.028em] text-foreground md:text-[56px]">
          {title}
        </h2>
        {description && (
          <p className="text-[19px] leading-snug text-muted-foreground md:text-[21px]">{description}</p>
        )}
      </div>
      {children}
    </div>
  )
}
