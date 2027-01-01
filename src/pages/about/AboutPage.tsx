import { Link } from 'react-router-dom'
import { ArrowRight, Compass, Cpu, Eye, ShieldCheck, Target, Wrench } from 'lucide-react'
import { SeoHead } from '@/components/common/SeoHead'
import { Button } from '@/components/ui/button'
import { Reveal } from '@/components/animations/Reveal'

const TECH_GROUPS = [
  {
    category: 'Frontend & Motion',
    items: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Framer Motion', 'shadcn/ui'],
  },
  {
    category: 'Backend & Data',
    items: ['PostgreSQL', 'Supabase', 'Row Level Security', 'Node.js', 'REST APIs', 'Edge Functions'],
  },
  {
    category: 'AI & Automation',
    items: ['Python', 'LLM Integrations', 'RAG Pipelines', 'pgvector', 'Workflow Orchestration'],
  },
  {
    category: 'Delivery & Tooling',
    items: ['GitHub', 'Vercel', 'Vitest', 'Docker', 'CI/CD Pipelines', 'Web Accessibility'],
  },
]

const PROCESS_STEPS = [
  {
    step: '01',
    icon: Compass,
    title: 'Discovery & Architecture',
    description:
      'We clarify the real user problem, define scope honestly, and map out the data model and system boundaries before writing production code.',
  },
  {
    step: '02',
    icon: Wrench,
    title: 'Design System & Prototyping',
    description:
      'We build cohesive typography, light/dark themes, responsive grids, and interactive flows that validate usability early.',
  },
  {
    step: '03',
    icon: ShieldCheck,
    title: 'Iterative Engineering',
    description:
      'Clean modular TypeScript, database-enforced security policies, automated tests, and transparent progress demos each milestone.',
  },
  {
    step: '04',
    icon: Cpu,
    title: 'Launch & Continuous Polish',
    description:
      'Production deployment, performance auditing, SEO readiness, and clear documentation so your team can own and evolve the software.',
  },
]

export function AboutPage() {
  return (
    <>
      <SeoHead
        title="About — PlayLab Vibe"
        description="Learn about PlayLab Vibe's mission, vision, engineering philosophy, technology stack, and working process."
        canonicalPath="/about"
      />

      {/* Intro Header */}
      <section className="relative overflow-hidden border-b border-[var(--border-primary)]">
        <div aria-hidden="true" className="grid-pattern pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative z-10 mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-24 lg:px-8">
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-[#009968] dark:text-[var(--color-primary)]">
            About PlayLab Vibe
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
            Thoughtful engineering for ambitious digital products.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            PlayLab Vibe is a technology startup and creative software studio focused on turning clear ideas into reliable, modern applications—without bloat, hype, or brittle shortcuts.
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          <Reveal>
            <div className="h-full rounded-3xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-8">
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-primary)] bg-[var(--bg-secondary)] text-[#009968] dark:text-[var(--color-primary)]">
                <Target className="h-5 w-5" />
              </div>
              <h2 className="text-2xl font-bold text-[var(--text-primary)]">Our Mission</h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                To design and engineer software products that feel effortless to use, remain maintainable over years, and solve concrete real-world problems for founders and teams.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="h-full rounded-3xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-8">
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-primary)] bg-[var(--bg-secondary)] text-[#009968] dark:text-[var(--color-primary)]">
                <Eye className="h-5 w-5" />
              </div>
              <h2 className="text-2xl font-bold text-[var(--text-primary)]">Our Vision</h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                To build an enduring independent technology lab known for calm design, disciplined full-stack craftsmanship, and practical experimentation in web, mobile, and AI software.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Development Philosophy */}
      <section className="border-y border-[var(--border-primary)] bg-[var(--bg-secondary)]/50">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8">
          <Reveal>
            <p className="font-mono text-xs font-medium uppercase tracking-widest text-[#009968] dark:text-[var(--color-primary)]">
              Philosophy
            </p>
            <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              How We Think About Software
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                title: 'Clarity over cleverness',
                body: 'Readable code, explicit types, and straightforward schemas outlast overly abstract frameworks. Every team member should be able to reason about the system.',
              },
              {
                title: 'Security by default',
                body: 'Authentication, validation, and database Row Level Security are designed into the foundation rather than bolted on before launch.',
              },
              {
                title: 'Restrained craft',
                body: 'Whitespace, typographic contrast, and subtle motion guide attention without distracting users or slowing down low-power devices.',
              },
            ].map((item, idx) => (
              <Reveal key={item.title} delay={idx * 0.06}>
                <div className="h-full rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6">
                  <span className="font-mono text-xs text-[#009968] dark:text-[var(--color-primary)]">
                    0{idx + 1}
                  </span>
                  <h3 className="mt-2 text-lg font-semibold text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {item.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Technologies We Use */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8">
        <Reveal>
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-[#009968] dark:text-[var(--color-primary)]">
            Toolbox
          </p>
          <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Technologies We Use
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)] sm:text-base">
            Modern, open-source, battle-tested technologies selected for reliability and developer velocity.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TECH_GROUPS.map((group, idx) => (
            <Reveal key={group.category} delay={idx * 0.05}>
              <div className="h-full rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  {group.category}
                </h3>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {group.items.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-[var(--border-primary)] bg-[var(--bg-secondary)] px-2.5 py-1 font-mono text-xs text-[var(--text-secondary)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Working Process */}
      <section className="border-t border-[var(--border-primary)] bg-[var(--bg-secondary)]/45">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8">
          <Reveal>
            <p className="font-mono text-xs font-medium uppercase tracking-widest text-[#009968] dark:text-[var(--color-primary)]">
              Process
            </p>
            <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              How We Work With You
            </h2>
          </Reveal>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((item, idx) => {
              const Icon = item.icon
              return (
                <Reveal key={item.step} delay={idx * 0.06}>
                  <div className="flex h-full flex-col rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-primary)] bg-[var(--bg-secondary)] text-[#009968] dark:text-[var(--color-primary)]">
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="font-mono text-xs font-semibold text-[var(--text-muted)]">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="mt-5 text-base font-semibold text-[var(--text-primary)]">
                      {item.title}
                    </h3>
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

      {/* CTA */}
      <section className="relative border-t border-[var(--border-primary)]">
        <div aria-hidden="true" className="diagonal-pattern pointer-events-none absolute inset-0 opacity-65" />
        <div className="relative z-10 mx-auto max-w-4xl px-5 py-16 text-center sm:px-6 sm:py-24">
          <div className="rounded-3xl border border-[var(--border-primary)] bg-[var(--bg-card)]/95 p-10 backdrop-blur-sm">
            <h2 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              Want to build something together?
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm text-[var(--text-secondary)] sm:text-base">
              Share your product idea or technical challenge—we&apos;ll respond with an honest assessment and clear next steps.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button asChild size="lg">
                <Link to="/contact">
                  Start a Conversation
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/projects">Explore Projects</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
