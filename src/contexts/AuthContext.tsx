import * as React from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { isSupabaseConfigured, requireSupabase, supabase } from '@/lib/supabase'
import type { Profile } from '@/types/database'

interface AuthContextValue {
  user: User | null
  session: Session | null
  profile: Profile | null
  isAdmin: boolean
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  updatePassword: (newPassword: string) => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined)

async function fetchProfile(userId: string): Promise<Profile | null> {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, role, created_at')
    .eq('id', userId)
    .maybeSingle()
  if (error) {
    console.error('Failed to load profile:', error.message)
    return null
  }
  return data as Profile | null
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = React.useState<Session | null>(null)
  const [user, setUser] = React.useState<User | null>(null)
  const [profile, setProfile] = React.useState<Profile | null>(null)
  const [loading, setLoading] = React.useState<boolean>(isSupabaseConfigured)

  React.useEffect(() => {
    const client = supabase
    if (!client) {
      setLoading(false)
      return
    }

    let mounted = true

    const init = async () => {
      try {
        const {
          data: { session: initialSession },
        } = await client.auth.getSession()
        if (!mounted) return
        setSession(initialSession)
        setUser(initialSession?.user ?? null)
        if (initialSession?.user) {
          const prof = await fetchProfile(initialSession.user.id)
          if (mounted) setProfile(prof)
        }
      } finally {
        if (mounted) setLoading(false)
      }
    }

    init()

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setUser(nextSession?.user ?? null)
      if (nextSession?.user) {
        // Defer profile query outside auth callback to prevent lock contention
        setTimeout(() => {
          fetchProfile(nextSession.user.id).then((prof) => {
            if (mounted) setProfile(prof)
          })
        }, 0)
      } else {
        setProfile(null)
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  const signIn = React.useCallback(async (email: string, password: string) => {
    const client = requireSupabase()
    const { data, error } = await client.auth.signInWithPassword({ email, password })
    if (error) throw new Error(error.message)
    if (data.user) {
      const prof = await fetchProfile(data.user.id)
      setProfile(prof)
      if (!prof || prof.role !== 'admin') {
        await client.auth.signOut()
        setProfile(null)
        throw new Error('This account does not have administrator permissions.')
      }
    }
  }, [])

  const signOut = React.useCallback(async () => {
    if (!supabase) return
    const { error } = await supabase.auth.signOut()
    if (error) throw new Error(error.message)
    setSession(null)
    setUser(null)
    setProfile(null)
  }, [])

  const resetPassword = React.useCallback(async (email: string) => {
    const client = requireSupabase()
    const redirectTo = `${window.location.origin}/admin/reset-password`
    const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo })
    if (error) throw new Error(error.message)
  }, [])

  const updatePassword = React.useCallback(async (newPassword: string) => {
    const client = requireSupabase()
    const { error } = await client.auth.updateUser({ password: newPassword })
    if (error) throw new Error(error.message)
  }, [])

  const refreshProfile = React.useCallback(async () => {
    if (!user) return
    const prof = await fetchProfile(user.id)
    setProfile(prof)
  }, [user])

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      profile,
      isAdmin: Boolean(user && profile?.role === 'admin'),
      loading,
      signIn,
      signOut,
      resetPassword,
      updatePassword,
      refreshProfile,
    }),
    [user, session, profile, loading, signIn, signOut, resetPassword, updatePassword, refreshProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
