import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { z } from 'zod'
import { CheckCircle2, Mail, MapPin, Send } from 'lucide-react'
import { toast } from 'sonner'
import { SeoHead } from '@/components/common/SeoHead'
import { SupabaseSetupNotice } from '@/components/common/StateViews'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useSiteSettings } from '@/contexts/SiteSettingsContext'
import { BUDGET_RANGE_OPTIONS, PROJECT_TYPE_OPTIONS } from '@/lib/constants'
import { isSupabaseConfigured } from '@/lib/supabase'
import { submitContactMessage } from '@/services/contact.service'

export const contactSchema = z.object({
  full_name: z.string().trim().min(2, 'Please enter your full name.').max(120),
  email: z.string().trim().email('Please enter a valid email address.').max(200),
  company: z.string().trim().max(120).optional().default(''),
  project_type: z.string().trim().min(2, 'Please select a project type.'),
  budget_range: z.string().trim().optional().default(''),
  message: z
    .string()
    .trim()
    .min(10, 'Please share at least 10 characters about your project.')
    .max(4000),
  website: z.string().max(0).optional().default(''), // honeypot
})

export function ContactPage() {
  const { settings } = useSiteSettings()
  const [searchParams] = useSearchParams()
  const initialService = searchParams.get('service') || ''

  const [form, setForm] = useState<{
    full_name: string
    email: string
    company: string
    project_type: string
    budget_range: string
    message: string
    website: string
  }>({
    full_name: '',
    email: '',
    company: '',
    project_type:
      PROJECT_TYPE_OPTIONS.find((opt) =>
        initialService.toLowerCase().includes(opt.toLowerCase().split(' ')[0]),
      ) || PROJECT_TYPE_OPTIONS[0],
    budget_range: '',
    message: initialService ? `Hi PlayLab Vibe, I'd like to discuss ${initialService}. ` : '',
    website: '', // hidden honeypot
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})
    setSubmitError(null)

    const parsed = contactSchema.safeParse(form)
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {}
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form')
        if (!nextErrors[key]) nextErrors[key] = issue.message
      }
      setErrors(nextErrors)
      return
    }

    // Silent honeypot drop for bots
    if (parsed.data.website) {
      setSubmitted(true)
      return
    }

    if (!isSupabaseConfigured) {
      setSubmitError('Supabase is not configured yet. Please connect your database to accept submissions.')
      return
    }

    setSubmitting(true)
    try {
      await submitContactMessage({
        full_name: parsed.data.full_name,
        email: parsed.data.email,
        company: parsed.data.company || null,
        project_type: parsed.data.project_type,
        budget_range: parsed.data.budget_range || null,
        message: parsed.data.message,
      })
      setSubmitted(true)
      toast.success('Message sent! We will get back to you soon.')
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to send your message.'
      setSubmitError(msg)
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <SeoHead
        title="Contact — PlayLab Vibe"
        description="Start a conversation with PlayLab Vibe about your next software product, web app, mobile app, or AI workflow."
        canonicalPath="/contact"
      />

      <section className="relative overflow-hidden border-b border-[var(--border-primary)]">
        <div aria-hidden="true" className="grid-pattern pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative z-10 mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8">
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-[#009968] dark:text-[var(--color-primary)]">
            Contact
          </p>
          <h1 className="mt-2.5 text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
            Let&apos;s Build Something Great
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)]">
            Tell us what you&apos;re working on, your timeline, and the goals that matter most. We&apos;ll follow up directly.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Sidebar Info */}
          <div className="lg:col-span-4 space-y-6">
            <div className="rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Direct Contact
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                Prefer email or have a quick technical question? Reach out directly.
              </p>

              <div className="mt-5 space-y-3 text-sm">
                <a
                  href={`mailto:${settings.general.contactEmail}`}
                  className="flex items-center gap-3 text-[var(--text-primary)] transition-colors hover:text-[#009968] dark:hover:text-[var(--color-primary)]"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-primary)] bg-[var(--bg-secondary)]">
                    <Mail className="h-4 w-4 text-[var(--color-primary)]" />
                  </span>
                  {settings.general.contactEmail}
                </a>
                <div className="flex items-center gap-3 text-[var(--text-secondary)]">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-primary)] bg-[var(--bg-secondary)]">
                    <MapPin className="h-4 w-4 text-[var(--text-muted)]" />
                  </span>
                  {settings.general.location}
                </div>
              </div>
            </div>

            {!isSupabaseConfigured && <SupabaseSetupNotice compact />}

            <div className="rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-secondary)]/55 p-6">
              <p className="font-mono text-xs font-medium uppercase tracking-widest text-[var(--text-muted)]">
                What happens next
              </p>
              <ol className="mt-4 space-y-3 text-sm text-[var(--text-secondary)]">
                <li className="flex gap-2.5">
                  <span className="font-mono text-xs font-semibold text-[var(--color-primary)]">01</span>
                  We review your brief and technical requirements.
                </li>
                <li className="flex gap-2.5">
                  <span className="font-mono text-xs font-semibold text-[var(--color-primary)]">02</span>
                  We reply with clarifying questions or proposed next steps.
                </li>
                <li className="flex gap-2.5">
                  <span className="font-mono text-xs font-semibold text-[var(--color-primary)]">03</span>
                  Together we scope timeline, milestones, and architecture.
                </li>
              </ol>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-8">
            <div className="rounded-3xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6 sm:p-9">
              {submitted ? (
                <div className="flex flex-col items-center py-12 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[var(--color-primary)]/40 bg-[var(--color-primary)]/15 text-[#009968] dark:text-[var(--color-primary)]">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <h2 className="mt-5 text-2xl font-bold text-[var(--text-primary)]">
                    Thanks for reaching out
                  </h2>
                  <p className="mt-2 max-w-md text-sm text-[var(--text-secondary)]">
                    Your inquiry has been securely saved. We&apos;ll review the details and get back to you at{' '}
                    <span className="font-medium text-[var(--text-primary)]">{form.email}</span>.
                  </p>
                  <Button
                    variant="outline"
                    className="mt-7"
                    onClick={() => {
                      setSubmitted(false)
                      setForm({
                        full_name: '',
                        email: '',
                        company: '',
                        project_type: PROJECT_TYPE_OPTIONS[0],
                        budget_range: '',
                        message: '',
                        website: '',
                      })
                    }}
                  >
                    Send another message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  {/* Honeypot field */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="website">Website</label>
                    <input
                      id="website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={form.website}
                      onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
                    />
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="full_name">Full name *</Label>
                      <Input
                        id="full_name"
                        value={form.full_name}
                        onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
                        placeholder="Alex Morgan"
                        aria-invalid={Boolean(errors.full_name)}
                      />
                      {errors.full_name && (
                        <p className="text-xs text-red-600 dark:text-red-400">{errors.full_name}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                        placeholder="alex@company.com"
                        aria-invalid={Boolean(errors.email)}
                      />
                      {errors.email && (
                        <p className="text-xs text-red-600 dark:text-red-400">{errors.email}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="company">Company (optional)</Label>
                      <Input
                        id="company"
                        value={form.company}
                        onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
                        placeholder="Your startup or team"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="project_type">Project type *</Label>
                      <Select
                        value={form.project_type}
                        onValueChange={(value) => setForm((f) => ({ ...f, project_type: value }))}
                      >
                        <SelectTrigger id="project_type">
                          <SelectValue placeholder="Select project type" />
                        </SelectTrigger>
                        <SelectContent>
                          {PROJECT_TYPE_OPTIONS.map((opt) => (
                            <SelectItem key={opt} value={opt}>
                              {opt}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors.project_type && (
                        <p className="text-xs text-red-600 dark:text-red-400">{errors.project_type}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="budget_range">Budget range (optional)</Label>
                    <Select
                      value={form.budget_range}
                      onValueChange={(value) => setForm((f) => ({ ...f, budget_range: value }))}
                    >
                      <SelectTrigger id="budget_range">
                        <SelectValue placeholder="Select an estimated budget" />
                      </SelectTrigger>
                      <SelectContent>
                        {BUDGET_RANGE_OPTIONS.map((opt) => (
                          <SelectItem key={opt} value={opt}>
                            {opt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message">Message *</Label>
                    <Textarea
                      id="message"
                      rows={6}
                      value={form.message}
                      onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                      placeholder="Describe your idea, key features, timeline, or any links we should review…"
                      aria-invalid={Boolean(errors.message)}
                    />
                    {errors.message && (
                      <p className="text-xs text-red-600 dark:text-red-400">{errors.message}</p>
                    )}
                  </div>

                  {submitError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-400"
                    >
                      {submitError}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-4 pt-2">
                    <p className="text-xs text-[var(--text-muted)]">
                      Your message is stored privately and never shared publicly.
                    </p>
                    <Button type="submit" size="lg" disabled={submitting}>
                      {submitting ? 'Sending…' : 'Send Message'}
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
