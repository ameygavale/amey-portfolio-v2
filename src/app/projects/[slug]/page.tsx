import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowUpRight, ChevronLeft, ChevronRight, Github } from 'lucide-react'

import { CaseStudySections } from '@/components/projects/case-study-sections'
import { ProjectHeroMedia } from '@/components/projects/project-hero-media'
import { PROJECTS } from '@/lib/constants'
import { normalizeMediaPaths } from '@/lib/media'

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }))
}

interface ProjectPageProps {
  params: {
    slug: string
  }
}

export function generateMetadata({ params }: ProjectPageProps) {
  const project = PROJECTS.find((item) => item.slug === params.slug)

  if (!project) {
    return {
      title: 'Project not found'
    }
  }

  return {
    title: `${project.title} | Case Study`,
    description: project.caseStudy.problem,
    alternates: { canonical: `/projects/${project.slug}` }
  }
}

export default function ProjectDetailPage({ params }: ProjectPageProps) {
  const index = PROJECTS.findIndex((item) => item.slug === params.slug)
  if (index === -1) notFound()
  const project = PROJECTS[index]
  const nextProject = PROJECTS[(index + 1) % PROJECTS.length]
  const mediaVideos = normalizeMediaPaths(project.media)
  const videoLinks = project.videoLinks?.filter(Boolean) ?? []
  const videos = [...mediaVideos, ...videoLinks]
  const headline = project.shortTitle ?? project.title

  return (
    <main className="min-h-screen bg-background pb-24 pt-10 md:pt-14">
      <div className="container mx-auto max-w-5xl px-6">
        <Link href="/#projects" className="apple-link text-[15px]">
          <ChevronLeft className="h-4 w-4" />
          All projects
        </Link>

        <header className="mx-auto mt-12 max-w-3xl text-center md:mt-16">
          <p className="text-[17px] font-semibold text-muted-foreground md:text-[19px]">{project.category}</p>
          <h1 className="mt-3 text-[44px] font-semibold leading-[1.05] tracking-[-0.03em] text-foreground md:text-[72px]">
            {headline}
          </h1>
          {headline !== project.title && (
            <p className="mt-4 text-[19px] leading-snug text-muted-foreground md:text-[21px]">{project.title}</p>
          )}
          {project.caseStudy.highlightMetric && (
            <span className="mt-6 inline-block rounded-full bg-card px-4 py-1.5 text-[15px] font-medium text-foreground/80">
              {project.caseStudy.highlightMetric}
            </span>
          )}
        </header>

        <div className="mt-12 md:mt-16">
          <ProjectHeroMedia
            title={project.title}
            image={project.image}
            videos={videos}
            projectSlug={project.slug}
          />
        </div>

        <p className="mx-auto mt-14 max-w-3xl text-center text-[19px] leading-relaxed text-foreground/80 md:mt-20 md:text-[21px]">
          {project.description}
        </p>

        <div className="mx-auto mt-20 max-w-4xl md:mt-24">
          <CaseStudySections caseStudy={project.caseStudy} technologies={project.technologies} />

          {(project.github || project.demo) && (
            <div className="mt-12 flex flex-wrap gap-3">
              {project.github && (
                <Link
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-6 text-[15px] font-medium text-background transition hover:opacity-85"
                >
                  <Github className="h-4 w-4" />
                  View code
                </Link>
              )}
              {project.demo && (
                <Link
                  href={project.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-card px-6 text-[15px] font-medium text-foreground transition hover:bg-foreground hover:text-background"
                >
                  External demo
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          )}

          {nextProject.slug !== project.slug && (
            <Link
              href={`/projects/${nextProject.slug}`}
              className="group mt-20 flex items-center justify-between gap-6 rounded-[1.75rem] bg-card p-8 transition duration-500 ease-out hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(0,0,0,0.08)] md:p-10 dark:hover:shadow-[0_18px_40px_rgba(0,0,0,0.5)]"
            >
              <div>
                <p className="text-[15px] font-semibold text-muted-foreground">Next project</p>
                <p className="mt-2 text-[28px] font-semibold leading-tight tracking-[-0.02em] text-foreground md:text-[36px]">
                  {nextProject.shortTitle ?? nextProject.title}
                </p>
                <p className="mt-1 text-[15px] text-muted-foreground">{nextProject.category}</p>
              </div>
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-background text-foreground transition-transform duration-500 group-hover:translate-x-1">
                <ChevronRight className="h-5 w-5" />
              </span>
            </Link>
          )}
        </div>
      </div>
    </main>
  )
}
