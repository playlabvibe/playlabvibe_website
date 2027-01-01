import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, KeyRound, Lock } from 'lucide-react'
import { toast } from 'sonner'
import { BrandLogo } from '@/components/common/BrandLogo'
import { SeoHead } from '@/components/common/SeoHead'
import { SupabaseSetupNotice } from '@/components/common/StateViews'
import { ThemeSwitcher } from '@/components/common/ThemeSwitcher'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/contexts/AuthContext'
import { isSupabaseConfigured } from '@/lib/supabase'

export function AdminLoginPage() {
  const { user, isAdmin, loading, signIn, resetPassword } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo =
    (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/admin'

  const [mode, setMode] = useState<'login' | 'reset'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [resetSent, setResetSent] = useState(false)

  if (!loading && user && isAdmin) {
    return <Navigate to={redirectTo} replace />
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      if (mode === 'login') {
        await signIn(email.trim(), password)
        toast.success('Welcome back')
        navigate(redirectTo, { replace: true })
      } else {
        await resetPassword(email.trim())
        setResetSent(true)
        toast.success('Password reset link sent')
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Authentication failed.'
      setError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <SeoHead title="Admin Sign In — PlayLab Vibe" noindex />
      <div className="relative flex min-h-screen flex-col items-center justify-center bg-[var(--bg-primary)] px-5 py-12">
        <div aria-hidden="true" className="grid-pattern pointer-events-none absolute inset-0 opacity-60" />

        <div className="absolute right-5 top-5 z-20 flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to site
            </Link>
          </Button>
          <ThemeSwitcher />
        </div>

        <div className="relative z-10 w-full max-w-md space-y-6">
          <div className="flex flex-col items-center text-center">
            <BrandLogo to="/" size="md" />
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              {mode === 'login' ? 'Admin Dashboard' : 'Reset Password'}
            </h1>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              {mode === 'login'
                ? 'Sign in with your authorized Supabase admin account.'
                : 'Enter your admin email to receive a password reset link.'}
            </p>
          </div>

          {!isSupabaseConfigured && <SupabaseSetupNotice compact />}

          <div className="rounded-3xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-7 shadow-[var(--shadow-subtle)]">
            {resetSent ? (
              <div className="space-y-4 text-center py-4">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-primary)]/15 text-[#009968] dark:text-[var(--color-primary)]">
                  <KeyRound className="h-5 w-5" />
                </div>
                <p className="text-sm text-[var(--text-secondary)]">
                  If an account exists for <strong className="text-[var(--text-primary)]">{email}</strong>, a reset link has been sent.
                </p>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setResetSent(false)
                    setMode('login')
                  }}
                >
                  Back to sign in
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="admin-email">Email</Label>
                  <Input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@playlabvibe.com"
                    disabled={!isSupabaseConfigured || submitting}
                  />
                </div>

                {mode === 'login' && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="admin-password">Password</Label>
                      <button
                        type="button"
                        onClick={() => {
                          setError(null)
                          setMode('reset')
                        }}
                        className="cursor-pointer text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <Input
                      id="admin-password"
                      type="password"
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      disabled={!isSupabaseConfigured || submitting}
                    />
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-400"
                  >
                    {error}
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full"
                  disabled={!isSupabaseConfigured || submitting}
                >
                  <Lock className="h-4 w-4" />
                  {submitting
                    ? mode === 'login'
                      ? 'Signing in…'
                      : 'Sending…'
                    : mode === 'login'
                      ? 'Sign In'
                      : 'Send Reset Link'}
                </Button>

                {mode === 'reset' && (
                  <button
                    type="button"
                    onClick={() => {
                      setError(null)
                      setMode('login')
                    }}
                    className="w-full cursor-pointer pt-1 text-center text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    Back to sign in
                  </button>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
