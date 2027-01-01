import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { KeyRound } from 'lucide-react'
import { toast } from 'sonner'
import { BrandLogo } from '@/components/common/BrandLogo'
import { SeoHead } from '@/components/common/SeoHead'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/contexts/AuthContext'

export function AdminResetPasswordPage() {
  const { updatePassword } = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    setSaving(true)
    try {
      await updatePassword(password)
      toast.success('Password updated successfully')
      navigate('/admin/login', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update password.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <SeoHead title="Set New Password — PlayLab Vibe" noindex />
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)] px-5 py-12">
        <div className="w-full max-w-md space-y-6">
          <div className="flex flex-col items-center text-center">
            <BrandLogo to="/" size="md" />
            <h1 className="mt-4 text-2xl font-bold text-[var(--text-primary)]">
              Set New Password
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Choose a strong password for your admin account.
            </p>
          </div>
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-3xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-7"
          >
            <div className="space-y-2">
              <Label htmlFor="new-password">New password</Label>
              <Input
                id="new-password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm password</Label>
              <Input
                id="confirm-password"
                type="password"
                required
                minLength={8}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </div>
            {error && (
              <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
            )}
            <Button type="submit" className="w-full" disabled={saving}>
              <KeyRound className="h-4 w-4" />
              {saving ? 'Updating…' : 'Update Password'}
            </Button>
          </form>
        </div>
      </div>
    </>
  )
}
