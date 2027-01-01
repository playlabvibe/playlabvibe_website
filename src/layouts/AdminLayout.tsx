import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Briefcase,
  ExternalLink,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { BrandLogo } from '@/components/common/BrandLogo'
import { ThemeSwitcher } from '@/components/common/ThemeSwitcher'
import { useAuth } from '@/contexts/AuthContext'
import { useSiteSettings } from '@/contexts/SiteSettingsContext'
import { getUnreadMessageCount } from '@/services/contact.service'
import { cn } from '@/lib/utils'

const SIDEBAR_LINKS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { to: '/admin/blog', label: 'Blog Posts', icon: FileText },
  { to: '/admin/services', label: 'Services', icon: Briefcase },
  { to: '/admin/messages', label: 'Messages', icon: Mail, showBadge: true },
  { to: '/admin/settings', label: 'Site Settings', icon: Settings },
]

export function AdminLayout() {
  const { user, profile, signOut } = useAuth()
  const { settings } = useSiteSettings()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    getUnreadMessageCount()
      .then(setUnreadCount)
      .catch(() => {})
  }, [])

  const handleLogout = async () => {
    try {
      await signOut()
      toast.success('Signed out')
      navigate('/admin/login')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Sign out failed')
    }
  }

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-[var(--border-primary)] px-5">
        <BrandLogo
          to="/admin"
          size="sm"
          lightSrc={settings.branding.lightLogoUrl}
          darkSrc={settings.branding.darkLogoUrl}
          alt={settings.general.siteName}
          onClick={() => setSidebarOpen(false)}
        />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] lg:hidden cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav aria-label="Admin navigation" className="flex-1 space-y-1 p-3">
        {SIDEBAR_LINKS.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-[var(--color-primary)]/14 text-[#007a55] dark:text-[var(--color-primary)] border border-[var(--color-primary)]/25'
                    : 'text-[var(--text-secondary)] border border-transparent hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]',
                )
              }
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4" />
                {item.label}
              </span>
              {item.showBadge && unreadCount > 0 && (
                <span className="rounded-full bg-[var(--color-primary)] px-2 py-0.5 text-[11px] font-semibold text-black">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t border-[var(--border-primary)] p-4">
        <div className="mb-3 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-secondary)]/60 p-3">
          <p className="truncate text-sm font-medium text-[var(--text-primary)]">
            {profile?.full_name || 'Administrator'}
          </p>
          <p className="truncate text-xs text-[var(--text-muted)]">{user?.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--border-primary)] px-3.5 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-[var(--bg-secondary)]/40 text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[var(--border-primary)] bg-[var(--bg-primary)] lg:block lg:sticky lg:top-0 lg:h-screen">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[85vw] border-r border-[var(--border-primary)] bg-[var(--bg-primary)] shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--border-primary)] bg-[var(--bg-primary)]/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-primary)] bg-[var(--bg-card)] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)]">
              Admin Console
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-primary)] bg-[var(--bg-card)] px-3.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)]"
            >
              View Site
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <ThemeSwitcher />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-5 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
