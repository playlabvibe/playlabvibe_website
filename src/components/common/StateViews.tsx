import type { LucideIcon } from 'lucide-react'
import { AlertCircle, Database, Inbox, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className,
}: {
  icon?: LucideIcon
  title: string
  description: string
  action?: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-secondary)] bg-[var(--bg-secondary)]/50 px-6 py-14 text-center',
        className,
      )}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border-primary)] bg-[var(--bg-card)] text-[var(--text-secondary)]">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="text-base font-semibold text-[var(--text-primary)]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[var(--text-secondary)] leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
  className,
}: {
  title?: string
  message: string
  onRetry?: () => void
  className?: string
}) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-red-500/25 bg-red-500/5 px-6 py-12 text-center',
        className,
      )}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400">
        <AlertCircle className="h-5 w-5" />
      </div>
      <h3 className="text-base font-semibold text-[var(--text-primary)]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-[var(--text-secondary)]">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="mt-4">
          <RefreshCw className="h-3.5 w-3.5" />
          Try again
        </Button>
      )}
    </div>
  )
}

export function SupabaseSetupNotice({
  compact = false,
  className,
}: {
  compact?: boolean
  className?: string
}) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-secondary)]/70 p-6 text-left',
        compact && 'p-4',
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--color-primary)]/30 bg-[var(--color-primary)]/10 text-[#007a55] dark:text-[var(--color-primary)]">
          <Database className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Connect Supabase to load live content
          </h3>
          <p className="mt-1 text-sm text-[var(--text-secondary)] leading-relaxed">
            This application is wired directly to Supabase PostgreSQL, Auth, and Storage. Set{' '}
            <code className="rounded bg-[var(--bg-card)] px-1.5 py-0.5 text-xs border border-[var(--border-primary)]">
              VITE_SUPABASE_URL
            </code>{' '}
            and{' '}
            <code className="rounded bg-[var(--bg-card)] px-1.5 py-0.5 text-xs border border-[var(--border-primary)]">
              VITE_SUPABASE_ANON_KEY
            </code>{' '}
            in <code className="rounded bg-[var(--bg-card)] px-1.5 py-0.5 text-xs border border-[var(--border-primary)]">.env</code>{' '}
            and apply the migrations in <code className="rounded bg-[var(--bg-card)] px-1.5 py-0.5 text-xs border border-[var(--border-primary)]">supabase/migrations/</code>.
          </p>
        </div>
      </div>
    </div>
  )
}

export function LoadingGrid({
  count = 3,
  columns = 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
}: {
  count?: number
  columns?: string
}) {
  return (
    <div className={cn('grid gap-6', columns)}>
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-5"
        >
          <Skeleton className="aspect-[16/10] w-full rounded-xl" />
          <Skeleton className="mt-4 h-5 w-2/3" />
          <Skeleton className="mt-2.5 h-4 w-full" />
          <Skeleton className="mt-1.5 h-4 w-4/5" />
          <div className="mt-4 flex gap-2">
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function PageLoader() {
  return (
    <div className="flex min-h-[50vh] w-full items-center justify-center">
      <div className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
        <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-primary)] animate-pulse" />
        Loading…
      </div>
    </div>
  )
}
