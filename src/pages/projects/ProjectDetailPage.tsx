import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, ExternalLink, Github, Layers } from 'lucide-react'
import { SeoHead } from '@/components/common/SeoHead'
import { EmptyState, ErrorState, PageLoader, SupabaseSetupNotice } from '@/components/common/StateViews'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { ProjectCard } from '@/features/projects/ProjectCard'
import { isSupabaseConfigured } from '@/lib/supabase'
import { getProjectBySlug, getPublishedProjects } from '@/services/projects.service'
import { sanitizeUrl } from '@/lib/utils'
import type { Project, ProjectGalleryItem } from '@/types/database'

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const [project, setProject] = useState<Project | null>(null)
  const [related, setRelated] = useState<Project[]>([])
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [error, setError] = useState<string | null>(null)
  const [activeImage, setActiveImage] = useState<ProjectGalleryItem | null>(null)

  useEffect(() => {
    if (!slug || !isSupabaseConfigured) {
      setLoading(false)
      return
    }
    let mounted = true
    setLoading(true)
    setError(null)
    getProjectBySlug(slug)
      .then(async (found) => {
        if (!mounted) return
        setProject(found)
        if (found) {
          const all = await getPublishedProjects({ limit: 4 })
          if (mounted) {
            setRelated(all.filter((p) => p.id !== found.id).slice(0, 3))
          }
        }
      })
      .catch((err) => {
        if (mounted) setError(err instanceof Error ? err.message : 'Unable to load project.')
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [slug])

  if (!isSupabaseConfigured) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-20 sm:px-6">
        <SupabaseSetupNotice />
      </div>
    )
  }

  if (loading) return <PageLoader />

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-20 sm:px-6">
        <ErrorState message={error} />
      </div>
    )
  }

  if (!project) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-20 sm:px-6">
        <EmptyState
          title="Project not found"
          description="This project may have been moved or is not currently published."
          action={
            <Button asChild variant="outline" size="sm">
              <Link to="/projects">Back to projects</Link>
            </Button>
          }
        />
      </div>
    )
  }

  const thumbnail = sanitizeUrl(project.thumbnail_url)
  const liveUrl = sanitizeUrl(project.content?.liveUrl)
  const githubUrl = sanitizeUrl(project.content?.githubUrl)
  const features = Array.isArray(project.content?.features) ? project.content.features : []
  const gallery = Array.isArray(project.gallery) ? project.gallery : []

  return (
    <>
      <SeoHead
        title={`${project.title} — PlayLab Vibe`}
        description={project.description}
        canonicalPath={`/projects/${project.slug}`}
        ogImage={thumbnail ?? undefined}
      />

      <article className="mx-auto max-w-5xl px-5 py-12 sm:px-6 sm:py-16 lg:px-8">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </Link>

        {/* Header */}
        <header className="mt-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent">{project.category}</Badge>
            <Badge variant="default" className="capitalize">
              {project.status}
            </Badge>
            {project.content?.year && <Badge variant="outline">{project.content.year}</Badge>}
            {project.content?.role && <Badge variant="secondary">{project.content.role}</Badge>}
          </div>

          <h1 className="mt-5 text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
            {project.title}
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-[var(--text-secondary)]">
            {project.description}
          </p>

          {(liveUrl || githubUrl) && (
            <div className="mt-6 flex flex-wrap gap-3">
              {liveUrl && (
                <Button asChild size="default">
                  <a href={liveUrl} target="_blank" rel="noopener noreferrer">
                    Live Project
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </Button>
              )}
              {githubUrl && (
                <Button asChild variant="outline" size="default">
                  <a href={githubUrl} target="_blank" rel="noopener noreferrer">
                    <Github className="h-4 w-4" />
                    Source Code
                  </a>
                </Button>
              )}
            </div>
          )}
        </header>

        {/* Cover */}
        <div className="mt-10 overflow-hidden rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-secondary)]">
          {thumbnail ? (
            <img src={thumbnail} alt={project.title} className="aspect-[16/9] w-full object-cover" />
          ) : (
            <div className="grid-pattern flex aspect-[16/8] w-full items-center justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] text-[var(--color-primary)]">
                <Layers className="h-7 w-7" />
              </div>
            </div>
          )}
        </div>

        {/* Overview */}
        {project.content?.overview && (
          <section className="mt-12">
            <h2 className="text-2xl font-bold text-[var(--text-primary)]">Overview</h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
              {project.content.overview}
            </p>
          </section>
        )}

        {/* Problem & Solution */}
        {(project.content?.problem || project.content?.solution) && (
          <section className="mt-10 grid gap-6 md:grid-cols-2">
            {project.content?.problem && (
              <div className="rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6">
                <p className="font-mono text-xs font-medium uppercase tracking-widest text-[var(--text-muted)]">
                  The Problem
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {project.content.problem}
                </p>
              </div>
            )}
            {project.content?.solution && (
              <div className="rounded-2xl border border-[var(--color-primary)]/35 bg-[var(--color-primary)]/5 p-6">
                <p className="font-mono text-xs font-medium uppercase tracking-widest text-[#007a55] dark:text-[var(--color-primary)]">
                  Our Solution
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-primary)]">
                  {project.content.solution}
                </p>
              </div>
            )}
          </section>
        )}

        {/* Features + Tech stack */}
        <section className="mt-12 grid gap-8 md:grid-cols-12">
          {features.length > 0 && (
            <div className="md:col-span-7">
              <h2 className="text-xl font-bold text-[var(--text-primary)]">Key Features</h2>
              <ul className="mt-4 space-y-3">
                {features.map((feat, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-[var(--text-secondary)]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {project.technologies.length > 0 && (
            <div className={features.length > 0 ? 'md:col-span-5' : 'md:col-span-12'}>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">Technology Stack</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-secondary)] px-3 py-1.5 font-mono text-xs text-[var(--text-primary)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Gallery */}
        {gallery.length > 0 && (
          <section className="mt-14">
            <h2 className="text-2xl font-bold text-[var(--text-primary)]">Screenshots</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {gallery.map((item, i) => {
                const safeSrc = sanitizeUrl(item.url)
                if (!safeSrc) return null
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveImage({ ...item, url: safeSrc })}
                    className="group cursor-pointer overflow-hidden rounded-xl border border-[var(--border-primary)] bg-[var(--bg-secondary)] text-left"
                  >
                    <img
                      src={safeSrc}
                      alt={item.alt || `${project.title} screenshot ${i + 1}`}
                      loading="lazy"
                      className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                    {item.caption && (
                      <p className="border-t border-[var(--border-primary)] px-3.5 py-2 text-xs text-[var(--text-secondary)]">
                        {item.caption}
                      </p>
                    )}
                  </button>
                )
              })}
            </div>
          </section>
        )}

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-20 border-t border-[var(--border-primary)] pt-14">
            <h2 className="text-2xl font-bold text-[var(--text-primary)]">More Projects</h2>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {related.map((item) => (
                <ProjectCard key={item.id} project={item} />
              ))}
            </div>
          </section>
        )}
      </article>

      <Dialog open={Boolean(activeImage)} onOpenChange={(open) => !open && setActiveImage(null)}>
        <DialogContent className="max-w-4xl p-2">
          <DialogTitle className="sr-only">{activeImage?.alt || 'Project screenshot'}</DialogTitle>
          {activeImage && (
            <img
              src={activeImage.url}
              alt={activeImage.alt || project.title}
              className="w-full rounded-xl object-contain"
            />
          )}
          {activeImage?.caption && (
            <p className="px-3 pb-2 text-sm text-[var(--text-secondary)]">{activeImage.caption}</p>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
