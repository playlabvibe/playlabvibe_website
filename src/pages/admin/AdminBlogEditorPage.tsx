import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Save, Send, X } from 'lucide-react'
import { toast } from 'sonner'
import { SeoHead } from '@/components/common/SeoHead'
import { ImageUploader } from '@/components/common/ImageUploader'
import { PageLoader } from '@/components/common/StateViews'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { TiptapEditor } from '@/features/blog/TiptapEditor'
import { useAuth } from '@/contexts/AuthContext'
import {
  createBlogPost,
  getAdminBlogPostById,
  getBlogCategories,
  updateBlogPost,
} from '@/services/blog.service'
import { htmlToMarkdown } from '@/lib/markdown'
import { calculateReadingTime, slugify } from '@/lib/utils'
import type { BlogCategory, ContentStatus, TiptapJSONContent } from '@/types/database'

export function AdminBlogEditorPage() {
  const { id } = useParams<{ id: string }>()
  const isNew = !id || id === 'new'
  const navigate = useNavigate()
  const { user } = useAuth()

  const autosaveKey = `playlab-blog-autosave-${id ?? 'new'}`

  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [autosaveStatus, setAutosaveStatus] = useState<'idle' | 'saved'>('idle')
  const [slugLocked, setSlugLocked] = useState(!isNew)
  const [categories, setCategories] = useState<BlogCategory[]>([])

  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [coverImage, setCoverImage] = useState<string | null>(null)
  const [categoryId, setCategoryId] = useState<string>('none')
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')
  const [status, setStatus] = useState<ContentStatus>('draft')
  const [featured, setFeatured] = useState(false)
  const [seoTitle, setSeoTitle] = useState('')
  const [seoDescription, setSeoDescription] = useState('')
  const [publishedAt, setPublishedAt] = useState<string | null>(null)
  const [contentJson, setContentJson] = useState<TiptapJSONContent>({ type: 'doc', content: [] })
  const [markdownContent, setMarkdownContent] = useState('')
  const [editorReadyKey, setEditorReadyKey] = useState('init')
  const hasLoadedRef = useRef(false)

  useEffect(() => {
    getBlogCategories()
      .then(setCategories)
      .catch(() => {})

    if (isNew) {
      hasLoadedRef.current = true
      setLoading(false)
      return
    }
    if (!id) return

    setLoading(true)
    getAdminBlogPostById(id)
      .then((post) => {
        if (!post) {
          toast.error('Article not found')
          navigate('/admin/blog')
          return
        }
        setTitle(post.title)
        setSlug(post.slug)
        setExcerpt(post.excerpt)
        setCoverImage(post.cover_image)
        setCategoryId(post.category_id ?? 'none')
        setTags(post.tags ?? [])
        setStatus(post.status)
        setFeatured(post.featured)
        setSeoTitle(post.seo_title ?? '')
        setSeoDescription(post.seo_description ?? '')
        setPublishedAt(post.published_at)
        setContentJson(post.content ?? { type: 'doc', content: [] })
        setMarkdownContent(post.markdown_content ?? '')
        setEditorReadyKey(post.id)
        hasLoadedRef.current = true
      })
      .catch((err) => {
        toast.error(err instanceof Error ? err.message : 'Unable to load article')
      })
      .finally(() => setLoading(false))
  }, [id, isNew, navigate])

  // Debounced local autosave recovery
  useEffect(() => {
    if (!hasLoadedRef.current || !title) return
    const timer = setTimeout(() => {
      try {
        window.localStorage.setItem(
          autosaveKey,
          JSON.stringify({ title, slug, excerpt, markdownContent, updatedAt: Date.now() }),
        )
        setAutosaveStatus('saved')
      } catch {
        // Ignore quota errors
      }
    }, 1500)
    return () => clearTimeout(timer)
  }, [title, slug, excerpt, markdownContent, autosaveKey])

  const addTag = () => {
    const clean = tagInput.trim()
    if (!clean) return
    if (!tags.includes(clean)) setTags((prev) => [...prev, clean])
    setTagInput('')
  }

  const persist = async (targetStatus: ContentStatus) => {
    if (!title.trim()) {
      toast.error('Article title is required')
      return
    }
    const finalSlug = slugify(slug || title)
    if (!finalSlug) {
      toast.error('Valid slug is required')
      return
    }

    const payload = {
      title: title.trim(),
      slug: finalSlug,
      excerpt: excerpt.trim(),
      content: contentJson,
      markdown_content: markdownContent || htmlToMarkdown(''),
      cover_image: coverImage,
      author_id: user?.id ?? null,
      category_id: categoryId === 'none' ? null : categoryId,
      tags,
      status: targetStatus,
      featured,
      seo_title: seoTitle.trim() || null,
      seo_description: seoDescription.trim() || null,
      published_at:
        targetStatus === 'published'
          ? publishedAt ?? new Date().toISOString()
          : publishedAt,
    }

    setSaving(true)
    try {
      if (isNew) {
        const created = await createBlogPost(payload)
        try {
          window.localStorage.removeItem(autosaveKey)
        } catch {
          // ignore
        }
        toast.success(targetStatus === 'published' ? 'Article published' : 'Draft saved')
        navigate(`/admin/blog/${created.id}`, { replace: true })
      } else if (id) {
        const updated = await updateBlogPost(id, payload)
        setStatus(updated.status)
        setPublishedAt(updated.published_at)
        try {
          window.localStorage.removeItem(autosaveKey)
        } catch {
          // ignore
        }
        toast.success(targetStatus === 'published' ? 'Article published' : 'Changes saved')
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save article')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <PageLoader />

  const readingTime = calculateReadingTime(markdownContent || excerpt)

  return (
    <>
      <SeoHead
        title={`${isNew ? 'New Article' : 'Edit Article'} — PlayLab Vibe Admin`}
        noindex
      />

      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <Button asChild variant="ghost" size="icon">
              <Link to="/admin/blog" aria-label="Back to blog">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                {isNew ? 'New Article' : 'Edit Article'}
              </h1>
              <div className="flex items-center gap-3 text-xs text-[var(--text-muted)]">
                <span>{readingTime} min read</span>
                {autosaveStatus === 'saved' && (
                  <span className="inline-flex items-center gap-1 text-[#009968] dark:text-[var(--color-primary)]">
                    <CheckCircle2 className="h-3 w-3" />
                    Draft cached locally
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => persist('draft')}
            >
              <Save className="h-4 w-4" />
              Save Draft
            </Button>
            <Button type="button" disabled={saving} onClick={() => persist('published')}>
              <Send className="h-4 w-4" />
              {status === 'published' ? 'Update Published' : 'Publish'}
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Main editor */}
          <div className="space-y-5 lg:col-span-8">
            <div className="space-y-4 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6">
              <div className="space-y-2">
                <Label htmlFor="blog-title">Title *</Label>
                <Input
                  id="blog-title"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value)
                    if (!slugLocked) setSlug(slugify(e.target.value))
                  }}
                  placeholder="Enter a compelling technical title"
                  className="text-base font-medium"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="blog-slug">Slug *</Label>
                <Input
                  id="blog-slug"
                  value={slug}
                  onChange={(e) => {
                    setSlugLocked(true)
                    setSlug(slugify(e.target.value))
                  }}
                  placeholder="my-article-slug"
                  className="font-mono text-xs"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="blog-excerpt">Excerpt / Subtitle</Label>
                <Textarea
                  id="blog-excerpt"
                  rows={2}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Brief summary shown on the blog listing and social previews…"
                />
              </div>
            </div>

            <TiptapEditor
              key={editorReadyKey}
              initialContent={contentJson}
              slugForExport={slug || 'article'}
              onChange={({ json, markdown }) => {
                setContentJson(json)
                setMarkdownContent(markdown)
                setAutosaveStatus('idle')
              }}
            />
          </div>

          {/* Right sidebar */}
          <div className="space-y-6 lg:col-span-4">
            <div className="space-y-4 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6">
              <h2 className="text-sm font-semibold">Metadata</h2>

              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Uncategorized</SelectItem>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between pt-1">
                <Label htmlFor="blog-featured">Featured Article</Label>
                <Switch id="blog-featured" checked={featured} onCheckedChange={setFeatured} />
              </div>

              <div className="space-y-2 pt-1">
                <Label>Tags</Label>
                <div className="flex gap-2">
                  <Input
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        addTag()
                      }
                    }}
                    placeholder="TypeScript, RLS…"
                  />
                  <Button type="button" variant="outline" onClick={addTag}>
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-md border border-[var(--border-primary)] bg-[var(--bg-secondary)] px-2 py-0.5 font-mono text-xs"
                    >
                      #{tag}
                      <button
                        type="button"
                        onClick={() => setTags((prev) => prev.filter((t) => t !== tag))}
                        className="cursor-pointer text-[var(--text-muted)] hover:text-red-500"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6">
              <h2 className="text-sm font-semibold">Cover Image</h2>
              <ImageUploader
                bucket="blog-images"
                folder="covers"
                value={coverImage}
                onChange={setCoverImage}
                label="Upload Cover"
              />
            </div>

            <div className="space-y-4 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6">
              <h2 className="text-sm font-semibold">SEO Settings</h2>
              <div className="space-y-2">
                <Label htmlFor="seo-title">SEO Title</Label>
                <Input
                  id="seo-title"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder={title || 'Defaults to article title'}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="seo-desc">SEO Description</Label>
                <Textarea
                  id="seo-desc"
                  rows={3}
                  value={seoDescription}
                  onChange={(e) => setSeoDescription(e.target.value)}
                  placeholder={excerpt || 'Defaults to article excerpt'}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
