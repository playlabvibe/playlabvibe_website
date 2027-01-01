import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react'
import { SeoHead } from '@/components/common/SeoHead'
import { DynamicServiceIcon } from '@/components/common/DynamicIcon'
import { EmptyState, ErrorState, LoadingGrid, SupabaseSetupNotice } from '@/components/common/StateViews'
import { Button } from '@/components/ui/button'
import { Reveal } from '@/components/animations/Reveal'
import { isSupabaseConfigured } from '@/lib/supabase'
import { getPublishedServices } from '@/services/services.service'
import type { Service } from '@/types/database'

export function ServicesPage() {
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [error, setError] = useState<string | null>(null)

  const load = async () => {
    if (!isSupabaseConfigured) return
    setLoading(true)
    setError(null)
    try {
      setServices(await getPublishedServices())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load services.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <>
      <SeoHead
        title="Services — PlayLab Vibe"
        description="Web applications, mobile apps, AI automation, backend APIs, and custom software built by PlayLab Vibe."
        canonicalPath="/services"
      />

      <section className="relative overflow-hidden border-b border-[var(--border-primary)]">
        <div aria-hidden="true" className="dot-pattern pointer-events-none absolute inset-0 opacity-70" />
        <div className="relative z-10 mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8">
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-[#009968] dark:text-[var(--color-primary)]">
            Capabilities
          </p>
          <h1 className="mt-2.5 text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
            Software Engineering Services
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)]">
            Focused technical capabilities tailored for startups and teams building modern digital products.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-20 lg:px-8">
        {!isSupabaseConfigured ? (
          <SupabaseSetupNotice />
        ) : loading ? (
          <LoadingGrid count={4} columns="grid-cols-1 md:grid-cols-2" />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : services.length === 0 ? (
          <EmptyState
            title="No services published yet"
            description="Manage and publish services inside the PlayLab Vibe admin dashboard."
          />
        ) : (
          <div className="space-y-8">
            {services.map((service, idx) => {
              const highlights = service.features?.highlights ?? []
              const technologies = service.features?.technologies ?? []
              const benefits = service.features?.benefits ?? []

              return (
                <Reveal key={service.id} delay={Math.min(idx * 0.05, 0.2)}>
                  <div className="rounded-3xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-7 sm:p-9 transition-colors hover:border-[var(--color-primary)]/40">
                    <div className="grid gap-8 lg:grid-cols-12">
                      <div className="lg:col-span-5 flex flex-col">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-primary)] bg-[var(--bg-secondary)] text-[#009968] dark:text-[var(--color-primary)]">
                          <DynamicServiceIcon name={service.icon} className="h-5 w-5" />
                        </div>
                        <h2 className="mt-5 text-2xl font-bold text-[var(--text-primary)]">
                          {service.title}
                        </h2>
                        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                          {service.description}
                        </p>

                        <div className="mt-6">
                          <Button asChild size="default">
                            <Link to={`/contact?service=${encodeURIComponent(service.title)}`}>
                              {service.features?.ctaLabel || 'Start a Conversation'}
                              <ArrowRight className="h-4 w-4" />
                            </Link>
                          </Button>
                        </div>
                      </div>

                      <div className="lg:col-span-7 grid gap-6 sm:grid-cols-2">
                        {highlights.length > 0 && (
                          <div>
                            <h3 className="font-mono text-xs font-medium uppercase tracking-widest text-[var(--text-muted)]">
                              What&apos;s Included
                            </h3>
                            <ul className="mt-3.5 space-y-2.5">
                              {highlights.map((item, i) => (
                                <li
                                  key={i}
                                  className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]"
                                >
                                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div className="space-y-6">
                          {benefits.length > 0 && (
                            <div>
                              <h3 className="font-mono text-xs font-medium uppercase tracking-widest text-[var(--text-muted)]">
                                Key Benefits
                              </h3>
                              <ul className="mt-3.5 space-y-2">
                                {benefits.map((b, i) => (
                                  <li
                                    key={i}
                                    className="flex items-start gap-2 text-sm text-[var(--text-primary)]"
                                  >
                                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]" />
                                    <span>{b}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {technologies.length > 0 && (
                            <div>
                              <h3 className="font-mono text-xs font-medium uppercase tracking-widest text-[var(--text-muted)]">
                                Technologies
                              </h3>
                              <div className="mt-3 flex flex-wrap gap-1.5">
                                {technologies.map((tech) => (
                                  <span
                                    key={tech}
                                    className="rounded-md border border-[var(--border-primary)] bg-[var(--bg-secondary)] px-2.5 py-1 font-mono text-xs text-[var(--text-secondary)]"
                                  >
                                    {tech}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </Reveal>
              )
            })}
          </div>
        )}
      </section>
    </>
  )
}
