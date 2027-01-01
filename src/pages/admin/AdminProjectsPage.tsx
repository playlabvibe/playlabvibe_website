import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Edit, Plus, Search, Star, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { SeoHead } from '@/components/common/SeoHead'
import { EmptyState, ErrorState, PageLoader } from '@/components/common/StateViews'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { deleteProject, getAdminProjects, updateProject } from '@/services/projects.service'
import { formatDate } from '@/lib/utils'
import type { Project } from '@/types/database'

export function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      setProjects(await getAdminProjects({ search }))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load projects.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const t = setTimeout(load, 200)
    return () => clearTimeout(t)
  }, [search])

  const togglePublished = async (project: Project) => {
    const nextStatus = project.status === 'published' ? 'draft' : 'published'
    try {
      const updated = await updateProject(project.id, { status: nextStatus })
      setProjects((prev) => prev.map((p) => (p.id === project.id ? updated : p)))
      toast.success(`Project ${nextStatus === 'published' ? 'published' : 'moved to draft'}`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Update failed')
    }
  }

  const toggleFeatured = async (project: Project) => {
    try {
      const updated = await updateProject(project.id, { featured: !project.featured })
      setProjects((prev) => prev.map((p) => (p.id === project.id ? updated : p)))
      toast.success(updated.featured ? 'Marked as featured' : 'Removed from featured')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Update failed')
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteProject(deleteTarget.id)
      setProjects((prev) => prev.filter((p) => p.id !== deleteTarget.id))
      toast.success('Project deleted')
      setDeleteTarget(null)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <SeoHead title="Manage Projects — PlayLab Vibe Admin" noindex />

      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Projects</h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Create, publish, feature, and manage your portfolio projects.
            </p>
          </div>
          <Button asChild>
            <Link to="/admin/projects/new">
              <Plus className="h-4 w-4" />
              New Project
            </Link>
          </Button>
        </div>

        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects…"
            className="pl-9"
          />
        </div>

        {loading ? (
          <PageLoader />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : projects.length === 0 ? (
          <EmptyState
            title="No projects found"
            description="Add your first project to start showcasing PlayLab Vibe's work."
            action={
              <Button asChild size="sm">
                <Link to="/admin/projects/new">Create Project</Link>
              </Button>
            }
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Project</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Published</TableHead>
                  <TableHead>Featured</TableHead>
                  <TableHead>Updated</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {projects.map((project) => (
                  <TableRow key={project.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium text-[var(--text-primary)]">{project.title}</p>
                        <p className="font-mono text-xs text-[var(--text-muted)]">/{project.slug}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{project.category}</Badge>
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={project.status === 'published'}
                        onCheckedChange={() => togglePublished(project)}
                        aria-label={`Toggle publish for ${project.title}`}
                      />
                    </TableCell>
                    <TableCell>
                      <button
                        type="button"
                        onClick={() => toggleFeatured(project)}
                        aria-label={`Toggle featured for ${project.title}`}
                        className="cursor-pointer rounded-md p-1.5 transition-colors hover:bg-[var(--bg-secondary)]"
                      >
                        <Star
                          className={
                            project.featured
                              ? 'h-4 w-4 fill-[var(--color-primary)] text-[var(--color-primary)]'
                              : 'h-4 w-4 text-[var(--text-muted)]'
                          }
                        />
                      </button>
                    </TableCell>
                    <TableCell className="text-xs text-[var(--text-muted)]">
                      {formatDate(project.updated_at)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button asChild variant="ghost" size="icon">
                          <Link to={`/admin/projects/${project.id}`} aria-label={`Edit ${project.title}`}>
                            <Edit className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteTarget(project)}
                          aria-label={`Delete ${project.title}`}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete project?</DialogTitle>
            <DialogDescription>
              This permanently removes <strong>{deleteTarget?.title}</strong> from Supabase. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="destructive" disabled={deleting} onClick={confirmDelete}>
              {deleting ? 'Deleting…' : 'Delete Project'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
