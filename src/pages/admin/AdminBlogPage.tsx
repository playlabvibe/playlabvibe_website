import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Edit, FolderPlus, Plus, Search, Star, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { SeoHead } from '@/components/common/SeoHead'
import { EmptyState, ErrorState, PageLoader } from '@/components/common/StateViews'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
import {
  createBlogCategory,
  deleteBlogCategory,
  deleteBlogPost,
  getAdminBlogPosts,
  getBlogCategories,
  updateBlogPost,
} from '@/services/blog.service'
import { formatDate, slugify } from '@/lib/utils'
import type { BlogCategory, BlogPost } from '@/types/database'

export function AdminBlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [categories, setCategories] = useState<BlogCategory[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<BlogPost | null>(null)
  const [catDialogOpen, setCatDialogOpen] = useState(false)
  const [catName, setCatName] = useState('')
  const [catDesc, setCatDesc] = useState('')

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const [p, c] = await Promise.all([getAdminBlogPosts({ search }), getBlogCategories()])
      setPosts(p)
      setCategories(c)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load blog posts.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const t = setTimeout(load, 200)
    return () => clearTimeout(t)
  }, [search])

  const togglePublish = async (post: BlogPost) => {
    const nextStatus = post.status === 'published' ? 'draft' : 'published'
    try {
      const updated = await updateBlogPost(post.id, {
        status: nextStatus,
        published_at: nextStatus === 'published' ? post.published_at ?? new Date().toISOString() : post.published_at,
      })
      setPosts((prev) => prev.map((p) => (p.id === post.id ? updated : p)))
      toast.success(nextStatus === 'published' ? 'Article published' : 'Moved to draft')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Update failed')
    }
  }

  const toggleFeatured = async (post: BlogPost) => {
    try {
      const updated = await updateBlogPost(post.id, { featured: !post.featured })
      setPosts((prev) => prev.map((p) => (p.id === post.id ? updated : p)))
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Update failed')
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteBlogPost(deleteTarget.id)
      setPosts((prev) => prev.filter((p) => p.id !== deleteTarget.id))
      toast.success('Article deleted')
      setDeleteTarget(null)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed')
    }
  }

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!catName.trim()) return
    try {
      const created = await createBlogCategory({
        name: catName.trim(),
        slug: slugify(catName),
        description: catDesc.trim() || null,
      })
      setCategories((prev) => [...prev, created])
      setCatName('')
      setCatDesc('')
      toast.success('Category added')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to add category')
    }
  }

  const handleRemoveCategory = async (catId: string) => {
    try {
      await deleteBlogCategory(catId)
      setCategories((prev) => prev.filter((c) => c.id !== catId))
      toast.success('Category removed')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to remove category')
    }
  }

  return (
    <>
      <SeoHead title="Manage Blog — PlayLab Vibe Admin" noindex />

      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Blog Posts</h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Write, edit, preview, and publish technical articles with Tiptap &amp; Markdown.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setCatDialogOpen(true)}>
              <FolderPlus className="h-4 w-4" />
              Categories
            </Button>
            <Button asChild>
              <Link to="/admin/blog/new">
                <Plus className="h-4 w-4" />
                New Article
              </Link>
            </Button>
          </div>
        </div>

        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search articles…"
            className="pl-9"
          />
        </div>

        {loading ? (
          <PageLoader />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : posts.length === 0 ? (
          <EmptyState
            title="No articles yet"
            description="Create your first blog post using the Tiptap rich-text & Markdown editor."
            action={
              <Button asChild size="sm">
                <Link to="/admin/blog/new">Write Article</Link>
              </Button>
            }
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Published</TableHead>
                  <TableHead>Featured</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {posts.map((post) => (
                  <TableRow key={post.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium text-[var(--text-primary)]">{post.title}</p>
                        <p className="font-mono text-xs text-[var(--text-muted)]">/blog/{post.slug}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      {post.category ? (
                        <Badge variant="outline">{post.category.name}</Badge>
                      ) : (
                        <span className="text-xs text-[var(--text-muted)]">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={post.status === 'published'}
                        onCheckedChange={() => togglePublish(post)}
                        aria-label={`Toggle publish for ${post.title}`}
                      />
                    </TableCell>
                    <TableCell>
                      <button
                        type="button"
                        onClick={() => toggleFeatured(post)}
                        className="cursor-pointer rounded-md p-1.5 hover:bg-[var(--bg-secondary)]"
                        aria-label={`Toggle featured for ${post.title}`}
                      >
                        <Star
                          className={
                            post.featured
                              ? 'h-4 w-4 fill-[var(--color-primary)] text-[var(--color-primary)]'
                              : 'h-4 w-4 text-[var(--text-muted)]'
                          }
                        />
                      </button>
                    </TableCell>
                    <TableCell className="text-xs text-[var(--text-muted)]">
                      {formatDate(post.published_at || post.updated_at)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button asChild variant="ghost" size="icon">
                          <Link to={`/admin/blog/${post.id}`} aria-label={`Edit ${post.title}`}>
                            <Edit className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteTarget(post)}
                          aria-label={`Delete ${post.title}`}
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

      {/* Delete Dialog */}
      <Dialog open={Boolean(deleteTarget)} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete article?</DialogTitle>
            <DialogDescription>
              Permanently remove <strong>{deleteTarget?.title}</strong>? This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete Article
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Categories Dialog */}
      <Dialog open={catDialogOpen} onOpenChange={setCatDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Blog Categories</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddCategory} className="space-y-3 border-b border-[var(--border-primary)] pb-4">
            <div className="space-y-1.5">
              <Label htmlFor="cat-name">New Category Name</Label>
              <Input
                id="cat-name"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="Engineering"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cat-desc">Description (optional)</Label>
              <Input
                id="cat-desc"
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                placeholder="Short category summary"
              />
            </div>
            <Button type="submit" size="sm">
              <Plus className="h-3.5 w-3.5" />
              Add Category
            </Button>
          </form>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between rounded-xl border border-[var(--border-primary)] bg-[var(--bg-secondary)]/50 px-3.5 py-2.5"
              >
                <div>
                  <p className="text-sm font-medium">{cat.name}</p>
                  <p className="font-mono text-[11px] text-[var(--text-muted)]">{cat.slug}</p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => handleRemoveCategory(cat.id)}
                >
                  <Trash2 className="h-3.5 w-3.5 text-red-500" />
                </Button>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
