import { Link } from 'react-router-dom'
import { ArrowUpRight, Layers } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn, sanitizeUrl } from '@/lib/utils'
import type { Project } from '@/types/database'

export function ProjectCard({ project, className }: { project: Project; className?: string }) {
  const thumbnail = sanitizeUrl(project.thumbnail_url)

  return (
    <Link
      to={`/projects/${project.slug}`}
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] transition-all duration-200 hover:-translate-y-1 hover:border-[var(--color-primary)]/50 hover:shadow-[0_12px_36px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_12px_36px_rgba(0,0,0,0.5)]',
        className,
      )}
    >
      {/* Thumbnail */}
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--border-primary)] bg-[var(--bg-secondary)]">
        {thumbnail ? (
          <img
            src={thumbnail}
            alt={project.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="grid-pattern flex h-full w-full items-center justify-center p-6">
            <div className="flex flex-col items-center gap-2 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-primary)] bg-[var(--bg-card)] text-[var(--color-primary)] shadow-sm">
                <Layers className="h-5 w-5" />
              </div>
              <span className="text-xs font-medium tracking-wider uppercase text-[var(--text-muted)]">
                {project.category}
              </span>
            </div>
          </div>
        )}

        <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
          <Badge variant="default" className="bg-[var(--bg-card)]/90 backdrop-blur-sm">
            {project.category}
          </Badge>
          {project.featured && (
            <Badge variant="accent" className="bg-[var(--bg-card)]/90 backdrop-blur-sm">
              Featured
            </Badge>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-semibold leading-snug text-[var(--text-primary)] group-hover:text-[var(--color-primary-hover)] dark:group-hover:text-[var(--color-primary)] transition-colors">
            {project.title}
          </h3>
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--border-primary)] text-[var(--text-secondary)] transition-all group-hover:border-[var(--color-primary)] group-hover:bg-[var(--color-primary)] group-hover:text-black">
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>

        <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          {project.description}
        </p>

        {project.technologies.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {project.technologies.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-[var(--border-primary)] bg-[var(--bg-secondary)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
              >
                {tech}
              </span>
            ))}
            {project.technologies.length > 4 && (
              <span className="rounded-md px-1.5 py-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                +{project.technologies.length - 4}
              </span>
            )}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between border-t border-[var(--border-primary)] pt-4 text-xs font-medium text-[var(--text-muted)]" style={{ marginTop: '1.25rem' }}>
          <span className="inline-flex items-center gap-1.5 capitalize">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-primary)]" />
            {project.status}
          </span>
          <span className="text-[var(--text-primary)] group-hover:text-[var(--color-primary-hover)] dark:group-hover:text-[var(--color-primary)]">
            View Project →
          </span>
        </div>
      </div>
    </Link>
  )
}
