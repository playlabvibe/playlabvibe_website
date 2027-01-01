import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { SeoHead } from '@/components/common/SeoHead'
import { Button } from '@/components/ui/button'

export function NotFoundPage() {
  return (
    <>
      <SeoHead title="Page Not Found — PlayLab Vibe" noindex />
      <section className="relative flex min-h-[70vh] items-center justify-center overflow-hidden px-5 py-24 text-center">
        <div aria-hidden="true" className="grid-pattern pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative z-10 max-w-lg rounded-3xl border border-[var(--border-primary)] bg-[var(--bg-card)]/95 p-10 backdrop-blur-sm">
          <p className="font-mono text-sm font-semibold text-[#009968] dark:text-[var(--color-primary)]">
            404
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Page not found
          </h1>
          <p className="mt-3 text-sm text-[var(--text-secondary)]">
            The route you requested does not exist or may have been moved.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link to="/">
                <ArrowLeft className="h-4 w-4" />
                Back to Homepage
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/projects">Explore Projects</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  )
}
