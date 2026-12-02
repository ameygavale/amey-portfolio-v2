import Image from 'next/image'

import { ProjectVideoGrid } from '@/components/projects/project-video-grid'

interface ProjectHeroMediaProps {
  title: string
  image?: string | null
  videos: string[]
  projectSlug: string
}

export function ProjectHeroMedia({ title, image, videos, projectSlug }: ProjectHeroMediaProps) {
  if (videos.length > 0) {
    return (
      <ProjectVideoGrid videos={videos} projectTitle={title} projectSlug={projectSlug} />
    )
  }

  if (image) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-[1.75rem] bg-card">
        <Image
          src={image}
          alt={title}
          fill
          className="object-cover"
          sizes="(min-width: 1024px) 1000px, 100vw"
          priority
        />
      </div>
    )
  }

  return (
    <div className="flex aspect-video w-full items-center justify-center rounded-[1.75rem] bg-card text-sm font-medium text-muted-foreground">
      Visual coming soon
    </div>
  )
}
