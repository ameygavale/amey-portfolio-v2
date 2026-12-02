import type { ReactNode } from 'react'

import type { CaseStudy, CaseStudyMetric } from '@/lib/constants'

interface CaseStudySectionsProps {
  caseStudy: CaseStudy
  technologies?: string[]
}

/** Small grey label above each block, Apple-style. */
function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-[15px] font-semibold text-muted-foreground">{children}</p>
}

const hoverLift =
  'transition duration-500 ease-out hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_18px_40px_rgba(0,0,0,0.5)]'

function ImpactTiles({ metrics }: { metrics: CaseStudyMetric[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {metrics.map((metric) => (
        <div
          key={metric.label}
          className={`flex flex-col justify-between rounded-[1.375rem] bg-card p-7 ${hoverLift}`}
        >
          <p className="text-[28px] font-semibold leading-[1.1] tracking-[-0.025em] text-foreground md:text-[32px]">
            {metric.value}
          </p>
          <p className="mt-6 text-[15px] text-muted-foreground">{metric.label}</p>
        </div>
      ))}
    </div>
  )
}

export function CaseStudySections({ caseStudy, technologies = [] }: CaseStudySectionsProps) {
  return (
    <article className="space-y-20 md:space-y-24">
      {caseStudy.results.length > 0 && <ImpactTiles metrics={caseStudy.results} />}

      <section className="space-y-4">
        <Eyebrow>The challenge</Eyebrow>
        <p className="text-[24px] font-semibold leading-[1.3] tracking-[-0.02em] text-foreground md:text-[32px] md:leading-[1.25]">
          {caseStudy.problem}
        </p>
      </section>

      <section className="grid gap-12 lg:grid-cols-5 lg:gap-14">
        <div className="space-y-4 lg:col-span-2">
          <Eyebrow>What I built</Eyebrow>
          <p className="text-[19px] leading-relaxed text-foreground/80">{caseStudy.role}</p>
        </div>

        {caseStudy.approach.length > 0 && (
          <div className="space-y-4 lg:col-span-3">
            <Eyebrow>How it works</Eyebrow>
            <ol className="-mx-4 space-y-1">
              {caseStudy.approach.map((step, index) => (
                <li
                  key={step}
                  className="group flex gap-5 rounded-[1.25rem] px-4 py-4 transition-colors duration-300 hover:bg-card"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-card text-[14px] font-semibold text-foreground/70 transition-colors duration-300 group-hover:bg-foreground group-hover:text-background">
                    {index + 1}
                  </span>
                  <p className="pt-0.5 text-[17px] leading-relaxed text-foreground/80">{step}</p>
                </li>
              ))}
            </ol>
          </div>
        )}
      </section>

      {caseStudy.architecture && (
        <section className={`space-y-4 rounded-[1.375rem] bg-card p-8 md:p-10 ${hoverLift}`}>
          <Eyebrow>Pipeline</Eyebrow>
          <p className="text-[19px] leading-relaxed text-foreground/80">{caseStudy.architecture}</p>
        </section>
      )}

      {caseStudy.lessonsLearned.length > 0 && (
        <section className="space-y-5">
          <Eyebrow>Takeaways</Eyebrow>
          <div className="grid gap-4 md:grid-cols-2">
            {caseStudy.lessonsLearned.map((lesson, index) => (
              <div key={lesson} className={`rounded-[1.375rem] bg-card p-7 ${hoverLift}`}>
                <p className="text-[13px] font-semibold text-muted-foreground">
                  {String(index + 1).padStart(2, '0')}
                </p>
                <p className="mt-3 text-[19px] font-medium leading-snug tracking-[-0.01em] text-foreground">
                  {lesson}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {technologies.length > 0 && (
        <section className="space-y-4 border-t border-border pt-10">
          <Eyebrow>Built with</Eyebrow>
          <div className="flex flex-wrap gap-2">
            {technologies.map((tech) => (
              <span
                key={tech}
                className="rounded-full bg-card px-4 py-1.5 text-[15px] text-foreground/80 transition-colors duration-300 hover:bg-foreground hover:text-background"
              >
                {tech}
              </span>
            ))}
          </div>
        </section>
      )}
    </article>
  )
}
