import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  Briefcase,
  FileText,
  FolderKanban,
  Mail,
  Plus,
} from 'lucide-react'
import { SeoHead } from '@/components/common/SeoHead'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ErrorState, PageLoader } from '@/components/common/StateViews'
import { getDashboardStats } from '@/services/dashboard.service'
import { formatRelativeTime } from '@/lib/utils'
import type { DashboardStats } from '@/types/database'

export function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      setStats(await getDashboardStats())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard stats.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  if (loading) return <PageLoader />
  if (error || !stats) {
    return <ErrorState message={error || 'No dashboard data available.'} onRetry={load} />
  }

  const metricCards = [
    {
      label: 'Total Projects',
      value: stats.totalProjects,
      sub: `${stats.publishedProjects} published`,
      icon: FolderKanban,
      to: '/admin/projects',
    },
    {
      label: 'Blog Posts',
      value: stats.totalPosts,
      sub: `${stats.publishedPosts} published`,
      icon: FileText,
      to: '/admin/blog',
    },
    {
      label: 'Contact Messages',
      value: stats.totalMessages,
      sub: `${stats.unreadMessages} unread`,
      icon: Mail,
      to: '/admin/messages',
    },
  ]

  const typeIcon = {
    project: FolderKanban,
    blog: FileText,
    service: Briefcase,
    message: Mail,
  }

  return (
    <>
      <SeoHead title="Dashboard Overview — PlayLab Vibe Admin" noindex />

      <div className="space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Overview
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Live metrics and recent activity from your Supabase database.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild size="sm">
              <Link to="/admin/projects/new">
                <Plus className="h-4 w-4" />
                New Project
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/admin/blog/new">
                <Plus className="h-4 w-4" />
                New Article
              </Link>
            </Button>
          </div>
        </div>

        {/* Metrics */}
        <div className="grid gap-5 sm:grid-cols-3">
          {metricCards.map((card) => {
            const Icon = card.icon
            return (
              <Link
                key={card.label}
                to={card.to}
                className="group rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6 transition-colors hover:border-[var(--color-primary)]/50"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[var(--text-secondary)]">
                    {card.label}
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-primary)] bg-[var(--bg-secondary)] text-[#009968] dark:text-[var(--color-primary)]">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-4 text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                  {card.value}
                </p>
                <div className="mt-2 flex items-center justify-between text-xs text-[var(--text-muted)]">
                  <span>{card.sub}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </Link>
            )
          })}
        </div>

        {/* Recent submissions + Recent activity */}
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Recent Submissions
              </h2>
              <Link
                to="/admin/messages"
                className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                View all →
              </Link>
            </div>
            {stats.recentMessages.length === 0 ? (
              <p className="py-8 text-center text-sm text-[var(--text-muted)]">
                No contact submissions yet.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-[var(--border-primary)]">
                {stats.recentMessages.map((msg) => (
                  <Link
                    key={msg.id}
                    to="/admin/messages"
                    className="flex items-start justify-between gap-3 py-3.5 transition-colors hover:opacity-80"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                          {msg.full_name}
                        </p>
                        {!msg.is_read && <Badge variant="accent">Unread</Badge>}
                      </div>
                      <p className="truncate text-xs text-[var(--text-secondary)]">
                        {msg.project_type} · {msg.email}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs text-[var(--text-muted)]">
                      {formatRelativeTime(msg.created_at)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Recent Activity</h2>
            {stats.recentActivity.length === 0 ? (
              <p className="py-8 text-center text-sm text-[var(--text-muted)]">
                Activity will appear as you create and update content.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-[var(--border-primary)]">
                {stats.recentActivity.map((item) => {
                  const Icon = typeIcon[item.type]
                  return (
                    <Link
                      key={item.id}
                      to={item.href}
                      className="flex items-center justify-between gap-3 py-3 transition-colors hover:opacity-80"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-primary)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]">
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                            {item.title}
                          </p>
                          <p className="text-xs capitalize text-[var(--text-muted)]">
                            {item.type} · {item.status}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 text-xs text-[var(--text-muted)]">
                        {formatRelativeTime(item.timestamp)}
                      </span>
                    </Link>
                  )
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  )
}
