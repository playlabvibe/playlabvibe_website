import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Compass,
  Gauge,
  Layers,
  Lightbulb,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { NoiseBackground } from '@/components/animations/NoiseBackground'
import { Spotlight } from '@/components/animations/Spotlight'
import { Reveal } from '@/components/animations/Reveal'
import { BorderBeam } from '@/components/animations/BorderBeam'
import { Magnetic } from '@/components/animations/Magnetic'
import { SeoHead } from '@/components/common/SeoHead'
import { DynamicServiceIcon } from '@/components/common/DynamicIcon'
import { EmptyState, ErrorState, LoadingGrid, SupabaseSetupNotice } from '@/components/common/StateViews'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ProjectCard } from '@/features/projects/ProjectCard'
import { useSiteSettings } from '@/contexts/SiteSettingsContext'
import { useTheme } from '@/contexts/ThemeContext'
import { isSupabaseConfigured } from '@/lib/supabase'
import { getPublishedProjects } from '@/services/projects.service'
import { getPublishedServices } from '@/services/services.service'
import type { Project, Service } from '@/types/database'

const WHY_CHOOSE_US = [
  {
    icon: Lightbulb,
    title: 'Innovation',
    description:
      'We pair emerging technologies with practical product sense—experimenting purposefully to solve real user bottlenecks.',
  },
  {
    icon: Code2,
    title: 'Clean Engineering',
    description:
      'Strict TypeScript, modular architecture, readable schemas, and maintainable conventions from the very first commit.',
  },
  {
    icon: Gauge,
    title: 'Performance',
    description:
      'Code-split bundles, lean database queries, lazy-loaded media, and restrained motion that stays responsive everywhere.',
  },
  {
    icon: Layers,
    title: 'Scalable Architecture',
    description:
      'Relational data modeling, Row Level Security, and cloud-ready infrastructure designed to grow with your product.',
  },
  {
    icon: Compass,
    title: 'User-Focused Design',
    description:
      'Minimalist interfaces, strong hierarchy, keyboard accessibility, and clear feedback across light and dark themes.',
  },
]

export function HomePage() {
  const { settings } = useSiteSettings()
  const { resolvedTheme } = useTheme()

  const [projects, setProjects] = useState<Project[]>([])
  const [projectsLoading, setProjectsLoading] = useState(isSupabaseConfigured)
  const [projectsError, setProjectsError] = useState<string | null>(null)

  const [services, setServices] = useState<Service[]>([])
  const [servicesLoading, setServicesLoading] = useState(isSupabaseConfigured)
  const [servicesError, setServicesError] = useState<string | null>(null)

  const loadData = async () => {
    if (!isSupabaseConfigured) return
    setProjectsLoading(true)
    setServicesLoading(true)
    setProjectsError(null)
    setServicesError(null)

    const [projRes, servRes] = await Promise.allSettled([
      getPublishedProjects({ featured: true, limit: 3 }),
      getPublishedServices(),
    ])

    if (projRes.status === 'fulfilled') {
      if (projRes.value.length > 0) {
        setProjects(projRes.value)
      } else {
        // Fallback to latest published projects if none are marked featured yet
        try {
          setProjects(await getPublishedProjects({ limit: 3 }))
        } catch {
          setProjects([])
        }
      }
    } else {
      setProjectsError(projRes.reason instanceof Error ? projRes.reason.message : 'Failed to load projects.')
    }
    setProjectsLoading(false)

    if (servRes.status === 'fulfilled') {
      setServices(servRes.value.slice(0, 6))
    } else {
      setServicesError(servRes.reason instanceof Error ? servRes.reason.message : 'Failed to load services.')
    }
    setServicesLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  const heroTitle = settings.homepage.heroTitle
  const heroHighlight = settings.homepage.heroHighlight
  const titleParts =
    heroHighlight && heroTitle.includes(heroHighlight)
      ? heroTitle.split(heroHighlight)
      : null

  return (
    <>
      <SeoHead
        title={settings.seo.defaultTitle}
        description={settings.seo.defaultDescription}
        canonicalPath="/"
        ogImage={settings.seo.ogImage}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: settings.general.siteName,
          description: settings.general.description,
          email: settings.general.contactEmail,
          url: window.location.origin,
        }}
      />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[var(--border-primary)] -mt-[84px] pt-[148px] pb-20 sm:pt-[176px] sm:pb-28">
        <NoiseBackground
          colorTheme={resolvedTheme === 'dark' ? 'playlab-dark' : 'playlab-light'}
          noiseOpacity={resolvedTheme === 'dark' ? 0.055 : 0.03}
          noiseSpeed={10}
        />
        <div
          aria-hidden="true"
          className="grid-pattern pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_38%,transparent_80%)]"
        />
        <Spotlight />

        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <Badge variant="accent" className="px-3.5 py-1 text-xs font-medium backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5" />
                {settings.homepage.heroBadge}
              </Badge>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 text-4xl font-extrabold leading-[1.06] tracking-[-0.035em] text-[var(--text-primary)] sm:text-6xl lg:text-[4.6rem]"
            >
              {titleParts ? (
                <>
                  {titleParts[0]}
                  <span className="relative inline-block text-[#00A873] dark:text-[var(--color-primary)]">
                    {heroHighlight}
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-1 left-0 right-0 h-[3px] rounded-full bg-[var(--color-primary)]/70"
                    />
                  </span>
                  {titleParts.slice(1).join(heroHighlight)}
                </>
              ) : (
                heroTitle
              )}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg"
            >
              {settings.homepage.heroSubtitle}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="mt-9 flex flex-wrap items-center justify-center gap-3.5"
            >
              <Magnetic>
                <Button asChild size="lg">
                  <Link to="/projects">
                    {settings.homepage.primaryCtaLabel}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </Magnetic>

              <Button asChild variant="outline" size="lg" className="bg-[var(--bg-primary)]/70 backdrop-blur-sm">
                <Link to="/contact">
                  {settings.homepage.secondaryCtaLabel}
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
            </motion.div>

            {/* Engineering principles strip (honest capabilities, no fake stats) */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.35 }}
              className="mt-14 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 border-t border-[var(--border-primary)] pt-8 text-xs font-medium tracking-wide uppercase text-[var(--text-muted)]"
            >
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-primary)]" />
                Full-Stack Web &amp; Mobile
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-primary)]" />
                AI &amp; Workflow Automation
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-primary)]" />
                PostgreSQL &amp; Security First
              </span>
            </motion.div>
          </div>
        </div>
      </section>

      {/* FEATURED PROJECTS */}
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-6 sm:py-24 lg:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs font-medium uppercase tracking-widest text-[#009968] dark:text-[var(--color-primary)]">
                01 / Selected Work
              </p>
              <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                Featured Projects
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                Products, platforms, and technical experiments built and maintained by PlayLab Vibe.
              </p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link to="/projects">
                View all projects
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </Reveal>

        <div className="mt-10">
          {!isSupabaseConfigured ? (
            <SupabaseSetupNotice />
          ) : projectsLoading ? (
            <LoadingGrid count={3} />
          ) : projectsError ? (
            <ErrorState message={projectsError} onRetry={loadData} />
          ) : projects.length === 0 ? (
            <EmptyState
              title="No published projects yet"
              description="Publish your first project in the admin dashboard to showcase it here."
              action={
                <Button asChild variant="outline" size="sm">
                  <Link to="/admin/projects">Open Admin Dashboard</Link>
                </Button>
              }
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project, idx) => (
                <Reveal key={project.id} delay={idx * 0.06}>
                  <ProjectCard project={project} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section className="relative border-y border-[var(--border-primary)] bg-[var(--bg-secondary)]/55">
        <div className="dot-pattern pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-6xl px-5 py-20 sm:px-6 sm:py-24 lg:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs font-medium uppercase tracking-widest text-[#009968] dark:text-[var(--color-primary)]">
                  02 / Capabilities
                </p>
                <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                  What We Build
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                  From focused MVPs to production-grade systems, every service is structured for clarity and long-term ownership.
                </p>
              </div>
              <Button asChild variant="outline" size="sm" className="bg-[var(--bg-card)]">
                <Link to="/services">
                  All services
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </Reveal>

          <div className="mt-10">
            {!isSupabaseConfigured ? (
              <SupabaseSetupNotice />
            ) : servicesLoading ? (
              <LoadingGrid count={3} />
            ) : servicesError ? (
              <ErrorState message={servicesError} onRetry={loadData} />
            ) : services.length === 0 ? (
              <EmptyState
                title="No services published yet"
                description="Add and publish services in the admin dashboard to display your studio capabilities."
              />
            ) : (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {services.map((service, idx) => (
                  <Reveal key={service.id} delay={idx * 0.05}>
                    <div className="group flex h-full flex-col rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6 transition-all duration-200 hover:border-[var(--color-primary)]/50">
                      <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-primary)] bg-[var(--bg-secondary)] text-[#009968] dark:text-[var(--color-primary)] transition-colors group-hover:border-[var(--color-primary)]/40 group-hover:bg-[var(--color-primary)]/10">
                        <DynamicServiceIcon name={service.icon} className="h-5 w-5" />
                      </div>
                      <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                        {service.title}
                      </h3>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {service.description}
                      </p>
                      <Link
                        to={`/contact?service=${encodeURIComponent(service.title)}`}
                        className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:text-[#009968] dark:hover:text-[var(--color-primary)]"
                      >
                        {service.features?.ctaLabel || 'Start a project'}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-6 sm:py-24 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <p className="font-mono text-xs font-medium uppercase tracking-widest text-[#009968] dark:text-[var(--color-primary)]">
              03 / About PlayLab Vibe
            </p>
            <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
              {settings.homepage.aboutTitle}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
              {settings.homepage.aboutBody}
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                { title: 'Who we are', text: 'A lean, engineering-led software startup and creative studio.' },
                { title: 'What we build', text: 'Web apps, mobile software, APIs, and applied AI tools.' },
                { title: 'Our approach', text: 'Small iterations, honest scoping, and crisp execution.' },
                { title: 'Our philosophy', text: 'Simple systems endure longer than clever complexity.' },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-secondary)]/55 p-4"
                >
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{item.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-7">
              <Button asChild variant="outline">
                <Link to="/about">
                  More about our studio
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-8 sm:p-10">
              <BorderBeam duration={14} />
              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-primary)] bg-[var(--bg-secondary)] px-3 py-1 font-mono text-xs text-[var(--text-secondary)]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                  How we ship
                </div>
                <ol className="mt-6 space-y-5">
                  {[
                    { step: '01', title: 'Discover & Scope', detail: 'Align on goals, constraints, data model, and concrete milestones.' },
                    { step: '02', title: 'Design Systems', detail: 'Craft minimalist, responsive UI patterns before scaling features.' },
                    { step: '03', title: 'Engineer & Secure', detail: 'Build with strict types, clean APIs, and database-enforced security.' },
                    { step: '04', title: 'Launch & Iterate', detail: 'Measure real behavior, optimize performance, and ship continuously.' },
                  ].map((item) => (
                    <li key={item.step} className="flex gap-4">
                      <span className="font-mono text-xs font-semibold text-[#009968] dark:text-[var(--color-primary)] pt-1">
                        {item.step}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[var(--text-primary)]">{item.title}</p>
                        <p className="mt-0.5 text-sm text-[var(--text-secondary)]">{item.detail}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="border-t border-[var(--border-primary)] bg-[var(--bg-secondary)]/45">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-6 sm:py-24 lg:px-8">
          <Reveal>
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-widest text-[#009968] dark:text-[var(--color-primary)]">
                04 / Standards
              </p>
              <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                Why Choose PlayLab Vibe
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                The engineering and design principles embedded into every line of software we deliver.
              </p>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {WHY_CHOOSE_US.map((item, idx) => {
              const Icon = item.icon
              return (
                <Reveal key={item.title} delay={idx * 0.05}>
                  <div className="flex h-full flex-col rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-5 transition-colors hover:border-[var(--color-primary)]/45">
                    <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-primary)] bg-[var(--bg-secondary)] text-[#009968] dark:text-[var(--color-primary)]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">{item.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {item.description}
                    </p>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="relative overflow-hidden border-t border-[var(--border-primary)]">
        <div aria-hidden="true" className="diagonal-pattern pointer-events-none absolute inset-0 opacity-75" />
        <div className="relative z-10 mx-auto max-w-4xl px-5 py-20 text-center sm:px-6 sm:py-28 lg:px-8">
          <Reveal>
            <div className="rounded-3xl border border-[var(--border-primary)] bg-[var(--bg-card)]/95 p-10 backdrop-blur-sm sm:p-14 shadow-[var(--shadow-subtle)]">
              <p className="font-mono text-xs font-medium uppercase tracking-widest text-[#009968] dark:text-[var(--color-primary)]">
                Let&apos;s Collaborate
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
                {settings.homepage.ctaTitle}
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {settings.homepage.ctaSubtitle}
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Magnetic>
                  <Button asChild size="lg">
                    <Link to="/contact">
                      {settings.homepage.ctaButtonLabel}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </Magnetic>
                <Button asChild variant="outline" size="lg">
                  <Link to="/blog">Read our journal</Link>
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
