import type { Metadata } from 'next'
import { Fragment } from 'react'
import { ChevronRight } from 'lucide-react'

import { SectionHeader } from '@/components/ui/section-header'
import { HeroSection } from '@/components/home/hero-section'
import { ProjectsShowcase } from '@/components/home/projects-showcase'
import { ExperienceSection } from '@/components/home/experience-section'
import { VisionLabSection } from '@/components/home/vision-lab-section'
import { ContactSection } from '@/components/home/contact-section'
import {
  SITE_CONFIG,
  PROJECTS,
  EXPERIENCE,
  EDUCATION,
  SKILLS,
} from '@/lib/constants'
import { getFeaturedPhotos } from '@/lib/photography'


export const metadata: Metadata = { alternates: { canonical: '/' } }

export default async function Home() {
  const featuredPhotos = await getFeaturedPhotos()
  const phoneHref = SITE_CONFIG.phone.replace(/[^\d+]/g, '')

  return (
    <main className="relative z-10 flex flex-col gap-24 pb-24">
      <HeroSection site={SITE_CONFIG} />

      <section id="skills" className="relative py-20">
        <div className="container mx-auto px-4">
          <SectionHeader module="Skills" title="Skills">
            <a
              href={SITE_CONFIG.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="apple-link"
            >
              Endorsements on LinkedIn
              <ChevronRight className="h-4 w-4" />
            </a>
          </SectionHeader>

          {/* Apple tech-specs style: one row per category, thin dividers, no boxes */}
          <dl className="border-t border-border">
            {/* Fewest skills first, most skills last (stable for ties). */}
            {[...SKILLS].sort((a, b) => a.items.length - b.items.length).map((skillGroup) => (
              <div key={skillGroup.category} className="border-b border-border py-1.5">
                <div className="-mx-4 grid gap-2 rounded-[1.25rem] px-4 py-5 transition-colors duration-300 hover:bg-card md:-mx-6 md:grid-cols-[240px_1fr] md:gap-10 md:px-6 md:py-6">
                <dt className="text-[17px] font-semibold text-foreground">{skillGroup.category}</dt>
                <dd className="text-[17px] leading-relaxed text-foreground/75 md:text-[19px]">
                  {skillGroup.items.map((item, index) => (
                    <Fragment key={item}>
                      <span className="whitespace-nowrap">
                        {item}
                        {index < skillGroup.items.length - 1 && (
                          <span aria-hidden="true" className="ml-2.5 text-foreground/25">
                            ·
                          </span>
                        )}
                      </span>
                      {index < skillGroup.items.length - 1 && <span className="mr-2.5"> </span>}
                    </Fragment>
                  ))}
                </dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <ExperienceSection roles={EXPERIENCE} />

      <ProjectsShowcase projects={PROJECTS} />

      <VisionLabSection photos={featuredPhotos} />

      <section id="education" className="relative py-20">
        <div className="container mx-auto px-4">
          <SectionHeader
            module="Education"
            title="Education"
            description="A foundation in autonomy, AI, and mechanical systems."
          />
          <div className="grid gap-5 md:grid-cols-2">
            {EDUCATION.map((entry) => {
              const coursework = entry.details
                .join(' ')
                .replace(/^Coursework:\s*/i, '')
                .replace(/\.$/, '')
              return (
                <article
                  key={entry.degree}
                  className="group flex flex-col rounded-[1.375rem] bg-card p-8 transition duration-500 ease-out hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(0,0,0,0.08)] md:p-10 dark:hover:shadow-[0_18px_40px_rgba(0,0,0,0.5)]"
                >
                  <p className="text-[15px] text-muted-foreground">
                    {entry.startDate} – {entry.endDate}
                  </p>
                  <h3 className="mt-4 text-[28px] font-semibold leading-tight tracking-[-0.022em] text-foreground md:text-[32px]">
                    {'major' in entry && entry.major ? entry.major : entry.degree}
                  </h3>
                  <p className="mt-1 text-[17px]">
                    <span className="text-foreground/80">{entry.degree}</span>
                    <span aria-hidden="true" className="mx-2 text-foreground/25">
                      ·
                    </span>
                    <span className="text-muted-foreground">{entry.school}</span>
                  </p>
                  {coursework && (
                    <div className="mt-8 border-t border-border pt-5">
                      <p className="text-[13px] font-semibold text-muted-foreground">Coursework</p>
                      <p className="mt-2 text-[15px] leading-relaxed text-foreground/75">{coursework}</p>
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <ContactSection
        email={SITE_CONFIG.email}
        phone={SITE_CONFIG.phone}
        phoneHref={phoneHref}
        linkedin={SITE_CONFIG.linkedin}
        location={SITE_CONFIG.location}
        calendarUrl={SITE_CONFIG.calendarUrl}
      />
    </main>
  )
}
