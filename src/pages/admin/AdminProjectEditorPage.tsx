import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Save, Trash2, X } from 'lucide-react'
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
import {
  createProject,
  getAdminProjectById,
  updateProject,
} from '@/services/projects.service'
import { slugify } from '@/lib/utils'
import type { ContentStatus, ProjectGalleryItem } from '@/types/database'

export function AdminProjectEditorPage() {
  const { id } = useParams<{ id: string }>()
  const isNew = !id || id === 'new'
  const navigate = useNavigate()

  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [slugLocked, setSlugLocked] = useState(!isNew)

  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Web App')
  const [status, setStatus] = useState<ContentStatus>('draft')
  const [featured, setFeatured] = useState(false)
  const [displayOrder, setDisplayOrder] = useState(0)
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null)
  const [technologies, setTechnologies] = useState<string[]>([])
  const [techInput, setTechInput] = useState('')

  const [overview, setOverview] = useState('')
  const [problem, setProblem] = useState('')
  const [solution, setSolution] = useState('')
  const [featuresText, setFeaturesText] = useState('')
  const [liveUrl, setLiveUrl] = useState('')
  const [githubUrl, setGithubUrl] = useState('')
  const [role, setRole] = useState('')
  const [year, setYear] = useState(String(new Date().getFullYear()))
  const [gallery, setGallery] = useState<ProjectGalleryItem[]>([])

  useEffect(() => {
    if (isNew || !id) return
    setLoading(true)
    getAdminProjectById(id)
      .then((proj) => {
        if (!proj) {
          toast.error('Project not found')
          navigate('/admin/projects')
          return
        }
        setTitle(proj.title)
        setSlug(proj.slug)
        setDescription(proj.description)
        setCategory(proj.category)
        setStatus(proj.status)
        setFeatured(proj.featured)
        setDisplayOrder(proj.display_order)
        setThumbnailUrl(proj.thumbnail_url)
        setTechnologies(proj.technologies ?? [])
        setOverview(proj.content?.overview ?? '')
        setProblem(proj.content?.problem ?? '')
        setSolution(proj.content?.solution ?? '')
        setFeaturesText((proj.content?.features ?? []).join('\n'))
        setLiveUrl(proj.content?.liveUrl ?? '')
        setGithubUrl(proj.content?.githubUrl ?? '')
        setRole(proj.content?.role ?? '')
        setYear(proj.content?.year ?? '')
        setGallery(proj.gallery ?? [])
      })
      .catch((err) => {
        toast.error(err instanceof Error ? err.message : 'Failed to load project')
      })
      .finally(() => setLoading(false))
  }, [id, isNew, navigate])

  const handleTitleChange = (val: string) => {
    setTitle(val)
    if (!slugLocked) setSlug(slugify(val))
  }

  const addTech = () => {
    const clean = techInput.trim()
    if (!clean) return
    if (!technologies.includes(clean)) setTechnologies((prev) => [...prev, clean])
    setTechInput('')
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      toast.error('Project title is required')
      return
    }
    const finalSlug = slugify(slug || title)
    if (!finalSlug) {
      toast.error('Valid project slug is required')
      return
    }

    const payload = {
      title: title.trim(),
      slug: finalSlug,
      description: description.trim(),
      category: category.trim() || 'Software',
      status,
      featured,
      display_order: Number(displayOrder) || 0,
      thumbnail_url: thumbnailUrl,
      technologies,
      gallery: gallery.filter((g) => g.url.trim()),
      content: {
        overview: overview.trim(),
        problem: problem.trim(),
        solution: solution.trim(),
        features: featuresText
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean),
        liveUrl: liveUrl.trim(),
        githubUrl: githubUrl.trim(),
        role: role.trim(),
        year: year.trim(),
      },
    }

    setSaving(true)
    try {
      if (isNew) {
        const created = await createProject(payload)
        toast.success('Project created')
        navigate(`/admin/projects/${created.id}`, { replace: true })
      } else if (id) {
        await updateProject(id, payload)
        toast.success('Project saved')
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <PageLoader />

  return (
    <>
      <SeoHead
        title={`${isNew ? 'New Project' : 'Edit Project'} — PlayLab Vibe Admin`}
        noindex
      />

      <form onSubmit={handleSave} className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <Button asChild variant="ghost" size="icon">
              <Link to="/admin/projects" aria-label="Back to projects">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                {isNew ? 'New Project' : 'Edit Project'}
              </h1>
              <p className="text-xs text-[var(--text-muted)]">/{slug || 'project-slug'}</p>
            </div>
          </div>

          <Button type="submit" disabled={saving}>
            <Save className="h-4 w-4" />
            {saving ? 'Saving…' : 'Save Project'}
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <div className="space-y-4 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="proj-title">Title *</Label>
                  <Input
                    id="proj-title"
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="VibeBoard Canvas"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="proj-slug">Slug *</Label>
                  <Input
                    id="proj-slug"
                    value={slug}
                    onChange={(e) => {
                      setSlugLocked(true)
                      setSlug(slugify(e.target.value))
                    }}
                    placeholder="vibeboard-canvas"
                    className="font-mono text-xs"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="proj-desc">Short Description</Label>
                <Textarea
                  id="proj-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Concise summary displayed on project cards…"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="proj-overview">Overview</Label>
                <Textarea
                  id="proj-overview"
                  rows={3}
                  value={overview}
                  onChange={(e) => setOverview(e.target.value)}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="proj-problem">Problem</Label>
                  <Textarea
                    id="proj-problem"
                    rows={4}
                    value={problem}
                    onChange={(e) => setProblem(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="proj-solution">Solution</Label>
                  <Textarea
                    id="proj-solution"
                    rows={4}
                    value={solution}
                    onChange={(e) => setSolution(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="proj-features">Key Features (one per line)</Label>
                <Textarea
                  id="proj-features"
                  rows={4}
                  value={featuresText}
                  onChange={(e) => setFeaturesText(e.target.value)}
                  placeholder="Real-time collaborative presence&#10;Light & dark theme support"
                />
              </div>
            </div>

            {/* Gallery */}
            <div className="space-y-4 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold">Screenshots Gallery</h2>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setGallery((prev) => [...prev, { url: '', alt: '', caption: '' }])}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Screenshot
                </Button>
              </div>
              {gallery.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">
                  No screenshots added yet. Click &quot;Add Screenshot&quot; to upload images.
                </p>
              ) : (
                <div className="space-y-4">
                  {gallery.map((item, idx) => (
                    <div
                      key={idx}
                      className="space-y-3 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-secondary)]/40 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium">Screenshot {idx + 1}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => setGallery((prev) => prev.filter((_, i) => i !== idx))}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-red-500" />
                        </Button>
                      </div>
                      <ImageUploader
                        bucket="project-images"
                        folder="gallery"
                        value={item.url || null}
                        onChange={(url) =>
                          setGallery((prev) =>
                            prev.map((g, i) => (i === idx ? { ...g, url: url ?? '' } : g)),
                          )
                        }
                      />
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Input
                          value={item.alt ?? ''}
                          onChange={(e) =>
                            setGallery((prev) =>
                              prev.map((g, i) => (i === idx ? { ...g, alt: e.target.value } : g)),
                            )
                          }
                          placeholder="Alt text"
                        />
                        <Input
                          value={item.caption ?? ''}
                          onChange={(e) =>
                            setGallery((prev) =>
                              prev.map((g, i) =>
                                i === idx ? { ...g, caption: e.target.value } : g,
                              ),
                            )
                          }
                          placeholder="Caption (optional)"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar settings */}
          <div className="space-y-6 lg:col-span-4">
            <div className="space-y-4 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6">
              <h2 className="text-sm font-semibold">Publishing</h2>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as ContentStatus)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between pt-1">
                <Label htmlFor="proj-featured">Featured on Homepage</Label>
                <Switch id="proj-featured" checked={featured} onCheckedChange={setFeatured} />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="proj-category">Category</Label>
                  <Input
                    id="proj-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="proj-order">Display Order</Label>
                  <Input
                    id="proj-order"
                    type="number"
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(Number(e.target.value))}
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="proj-year">Year</Label>
                  <Input
                    id="proj-year"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    placeholder="2027"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="proj-role">Role</Label>
                  <Input
                    id="proj-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="Studio Product"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6">
              <h2 className="text-sm font-semibold">Thumbnail</h2>
              <ImageUploader
                bucket="project-images"
                folder="thumbnails"
                value={thumbnailUrl}
                onChange={setThumbnailUrl}
                label="Upload Thumbnail"
              />
            </div>

            <div className="space-y-3 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6">
              <h2 className="text-sm font-semibold">Technologies</h2>
              <div className="flex gap-2">
                <Input
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addTech()
                    }
                  }}
                  placeholder="React, TypeScript…"
                />
                <Button type="button" variant="outline" onClick={addTech}>
                  Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {technologies.map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center gap-1 rounded-md border border-[var(--border-primary)] bg-[var(--bg-secondary)] px-2 py-0.5 font-mono text-xs"
                  >
                    {tech}
                    <button
                      type="button"
                      onClick={() => setTechnologies((prev) => prev.filter((t) => t !== tech))}
                      className="cursor-pointer text-[var(--text-muted)] hover:text-red-500"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6">
              <h2 className="text-sm font-semibold">External Links</h2>
              <div className="space-y-2">
                <Label htmlFor="proj-live">Live URL</Label>
                <Input
                  id="proj-live"
                  type="url"
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="proj-gh">GitHub URL</Label>
                <Input
                  id="proj-gh"
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/..."
                />
              </div>
            </div>
          </div>
        </div>
      </form>
    </>
  )
}
