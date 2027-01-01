import { useEffect, useMemo, useState } from 'react'
import { Search, Star } from 'lucide-react'
import { SeoHead } from '@/components/common/SeoHead'
import { EmptyState, ErrorState, LoadingGrid, SupabaseSetupNotice } from '@/components/common/StateViews'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { ProjectCard } from '@/features/projects/ProjectCard'
import { Reveal } from '@/components/animations/Reveal'
import { isSupabaseConfigured } from '@/lib/supabase'
import { getPublishedProjects } from '@/services/projects.service'
import { cn } from '@/lib/utils'
import type { Project } from '@/types/database'

export function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [error, setError] = useState<string | null>(null)
  const [category, setCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [onlyFeatured, setOnlyFeatured] = useState(false)

  const load = async () => {
    if (!isSupabaseConfigured) return
    setLoading(true)
    setError(null)
    try {
      const data = await getPublishedProjects()
      setProjects(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load projects.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category).filter(Boolean)))
    return ['All', ...unique]
  }, [projects])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return projects.filter((project) => {
      if (category !== 'All' && project.category !== category) return false
      if (onlyFeatured && !project.featured) return false
      if (!q) return true
      return (
        project.title.toLowerCase().includes(q) ||
        project.description.toLowerCase().includes(q) ||
        project.category.toLowerCase().includes(q) ||
        project.technologies.some((t) => t.toLowerCase().includes(q))
      )
    })
  }, [projects, category, search, onlyFeatured])

  return (
    <>
      <SeoHead
        title="Projects — PlayLab Vibe"
        description="Explore products, web applications, developer tools, and AI experiments built by PlayLab Vibe."
        canonicalPath="/projects"
      />

      <section className="relative overflow-hidden border-b border-[var(--border-primary)]">
        <div aria-hidden="true" className="grid-pattern pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative z-10 mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8">
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-[#009968] dark:text-[var(--color-primary)]">
            Portfolio
          </p>
          <h1 className="mt-2.5 text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
            Our Projects &amp; Experiments
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)]">
            A curated collection of software products, platforms, and technical prototypes designed and engineered by PlayLab Vibe.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Filters */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  'cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                  category === cat
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-black'
                    : 'border-[var(--border-primary)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                )}
              >
                {cat}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setOnlyFeatured((v) => !v)}
              className={cn(
                'inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                onlyFeatured
                  ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/15 text-[#007a55] dark:text-[var(--color-primary)]'
                  : 'border-[var(--border-primary)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
              )}
            >
              <Star className="h-3.5 w-3.5" />
              Featured
            </button>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects or tech…"
              aria-label="Search projects"
              className="pl-9"
            />
          </div>
        </div>

        <div className="mt-10">
          {!isSupabaseConfigured ? (
            <SupabaseSetupNotice />
          ) : loading ? (
            <LoadingGrid count={6} />
          ) : error ? (
            <ErrorState message={error} onRetry={load} />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No matching projects"
              description="Try clearing your filters or search query to view all published projects."
              action={
                (category !== 'All' || search || onlyFeatured) && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setCategory('All')
                      setSearch('')
                      setOnlyFeatured(false)
                    }}
                  >
                    Reset filters
                  </Button>
                )
              }
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((project, idx) => (
                <Reveal key={project.id} delay={Math.min(idx * 0.04, 0.24)}>
                  <ProjectCard project={project} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
