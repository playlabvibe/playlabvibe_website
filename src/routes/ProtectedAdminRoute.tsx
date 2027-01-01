import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { isSupabaseConfigured } from '@/lib/supabase'
import { PageLoader } from '@/components/common/StateViews'
import { Button } from '@/components/ui/button'

export function ProtectedAdminRoute() {
  const { user, isAdmin, loading, signOut } = useAuth()
  const location = useLocation()

  if (!isSupabaseConfigured) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />
  }

  if (loading) {
    return <PageLoader />
  }

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)] px-5">
        <div className="max-w-md rounded-3xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-red-500/30 bg-red-500/10 text-red-500">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">Access Restricted</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Your account is signed in, but does not have administrator privileges in{' '}
            <code className="rounded bg-[var(--bg-secondary)] px-1.5 py-0.5 text-xs">
              public.profiles
            </code>
            .
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button variant="outline" onClick={() => signOut()}>
              Sign out
            </Button>
            <Button asChild>
              <a href="/">Go Home</a>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return <Outlet />
}
