import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUp, Edit, Plus, Save, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { SeoHead } from '@/components/common/SeoHead'
import { DynamicServiceIcon, SERVICE_ICON_OPTIONS } from '@/components/common/DynamicIcon'
import { EmptyState, ErrorState, PageLoader } from '@/components/common/StateViews'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  createService,
  deleteService,
  getAdminServices,
  updateService,
} from '@/services/services.service'
import { slugify } from '@/lib/utils'
import type { ContentStatus, Service } from '@/types/database'

interface ServiceFormState {
  id?: string
  title: string
  slug: string
  description: string
  icon: string
  status: ContentStatus
  display_order: number
  highlightsText: string
  technologiesText: string
  benefitsText: string
  ctaLabel: string
}

const EMPTY_FORM: ServiceFormState = {
  title: '',
  slug: '',
  description: '',
  icon: 'Globe',
  status: 'published',
  display_order: 1,
  highlightsText: '',
  technologiesText: '',
  benefitsText: '',
  ctaLabel: 'Start a Conversation',
}

export function AdminServicesPage() {
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState<ServiceFormState>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      setServices(await getAdminServices())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load services.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const openCreate = () => {
    setForm({ ...EMPTY_FORM, display_order: services.length + 1 })
    setDialogOpen(true)
  }

  const openEdit = (s: Service) => {
    setForm({
      id: s.id,
      title: s.title,
      slug: s.slug,
      description: s.description,
      icon: s.icon || 'Layers',
      status: s.status,
      display_order: s.display_order,
      highlightsText: (s.features?.highlights ?? []).join('\n'),
      technologiesText: (s.features?.technologies ?? []).join(', '),
      benefitsText: (s.features?.benefits ?? []).join('\n'),
      ctaLabel: s.features?.ctaLabel ?? 'Start a Conversation',
    })
    setDialogOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) return
    const payload = {
      title: form.title.trim(),
      slug: slugify(form.slug || form.title),
      description: form.description.trim(),
      icon: form.icon,
      status: form.status,
      display_order: Number(form.display_order) || 0,
      features: {
        highlights: form.highlightsText.split('\n').map((l) => l.trim()).filter(Boolean),
        technologies: form.technologiesText.split(',').map((t) => t.trim()).filter(Boolean),
        benefits: form.benefitsText.split('\n').map((l) => l.trim()).filter(Boolean),
        ctaLabel: form.ctaLabel.trim() || 'Start a Conversation',
      },
    }

    setSaving(true)
    try {
      if (form.id) {
        const updated = await updateService(form.id, payload)
        setServices((prev) => prev.map((s) => (s.id === form.id ? updated : s)))
        toast.success('Service updated')
      } else {
        const created = await createService(payload)
        setServices((prev) => [...prev, created])
        toast.success('Service created')
      }
      setDialogOpen(false)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const move = async (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= services.length) return
    const a = services[index]
    const b = services[target]
    try {
      const [ua, ub] = await Promise.all([
        updateService(a.id, { display_order: b.display_order }),
        updateService(b.id, { display_order: a.display_order === b.display_order ? a.display_order + direction : a.display_order }),
      ])
      const next = [...services]
      next[index] = ub
      next[target] = ua
      next.sort((x, y) => x.display_order - y.display_order)
      setServices(next)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Reorder failed')
    }
  }

  const togglePublish = async (service: Service) => {
    const nextStatus = service.status === 'published' ? 'draft' : 'published'
    try {
      const updated = await updateService(service.id, { status: nextStatus })
      setServices((prev) => prev.map((s) => (s.id === service.id ? updated : s)))
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Update failed')
    }
  }

  const handleDelete = async (service: Service) => {
    if (!window.confirm(`Delete "${service.title}"?`)) return
    try {
      await deleteService(service.id)
      setServices((prev) => prev.filter((s) => s.id !== service.id))
      toast.success('Service deleted')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed')
    }
  }

  return (
    <>
      <SeoHead title="Manage Services — PlayLab Vibe Admin" noindex />

      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Services</h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Add, edit, reorder, and publish studio capabilities shown on the website.
            </p>
          </div>
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add Service
          </Button>
        </div>

        {loading ? (
          <PageLoader />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : services.length === 0 ? (
          <EmptyState
            title="No services yet"
            description="Create your first service offering."
            action={
              <Button size="sm" onClick={openCreate}>
                Add Service
              </Button>
            }
          />
        ) : (
          <div className="space-y-3">
            {services.map((service, idx) => (
              <div
                key={service.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-5 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-primary)] bg-[var(--bg-secondary)] text-[#009968] dark:text-[var(--color-primary)]">
                    <DynamicServiceIcon name={service.icon} className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-[var(--text-primary)]">{service.title}</p>
                    <p className="mt-0.5 line-clamp-1 text-sm text-[var(--text-secondary)]">
                      {service.description}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Switch
                    checked={service.status === 'published'}
                    onCheckedChange={() => togglePublish(service)}
                    aria-label={`Publish ${service.title}`}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={idx === 0}
                    onClick={() => move(idx, -1)}
                    aria-label="Move up"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={idx === services.length - 1}
                    onClick={() => move(idx, 1)}
                    aria-label="Move down"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => openEdit(service)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(service)}>
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{form.id ? 'Edit Service' : 'New Service'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="srv-title">Service Title *</Label>
                <Input
                  id="srv-title"
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      title: e.target.value,
                      slug: f.id ? f.slug : slugify(e.target.value),
                    }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Icon</Label>
                <Select
                  value={form.icon}
                  onValueChange={(v) => setForm((f) => ({ ...f, icon: v }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SERVICE_ICON_OPTIONS.map((name) => (
                      <SelectItem key={name} value={name}>
                        {name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="srv-desc">Description</Label>
              <Textarea
                id="srv-desc"
                rows={3}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="srv-highlights">Features (one per line)</Label>
                <Textarea
                  id="srv-highlights"
                  rows={4}
                  value={form.highlightsText}
                  onChange={(e) => setForm((f) => ({ ...f, highlightsText: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="srv-benefits">Benefits (one per line)</Label>
                <Textarea
                  id="srv-benefits"
                  rows={4}
                  value={form.benefitsText}
                  onChange={(e) => setForm((f) => ({ ...f, benefitsText: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="srv-tech">Technologies (comma-separated)</Label>
                <Input
                  id="srv-tech"
                  value={form.technologiesText}
                  onChange={(e) => setForm((f) => ({ ...f, technologiesText: e.target.value }))}
                  placeholder="React, TypeScript, Supabase"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="srv-cta">CTA Label</Label>
                <Input
                  id="srv-cta"
                  value={form.ctaLabel}
                  onChange={(e) => setForm((f) => ({ ...f, ctaLabel: e.target.value }))}
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                <Save className="h-4 w-4" />
                {saving ? 'Saving…' : 'Save Service'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
