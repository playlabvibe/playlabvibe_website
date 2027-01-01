import * as React from 'react'
import { DEFAULT_SITE_SETTINGS } from '@/lib/constants'
import { isSupabaseConfigured } from '@/lib/supabase'
import { getPublicSiteSettings } from '@/services/settings.service'
import type { SiteSettingsMap } from '@/types/database'

interface SiteSettingsContextValue {
  settings: SiteSettingsMap
  loading: boolean
  refresh: () => Promise<void>
}

const SiteSettingsContext = React.createContext<SiteSettingsContextValue | undefined>(undefined)

export function SiteSettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = React.useState<SiteSettingsMap>(DEFAULT_SITE_SETTINGS)
  const [loading, setLoading] = React.useState<boolean>(isSupabaseConfigured)

  const load = React.useCallback(async (force = false) => {
    if (!isSupabaseConfigured) {
      setLoading(false)
      return
    }
    try {
      const next = await getPublicSiteSettings(force)
      setSettings(next)
    } catch {
      // Keep clean default brand settings if table isn't migrated yet
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    load(false)
  }, [load])

  const refresh = React.useCallback(() => load(true), [load])

  const value = React.useMemo(
    () => ({ settings, loading, refresh }),
    [settings, loading, refresh],
  )

  return (
    <SiteSettingsContext.Provider value={value}>{children}</SiteSettingsContext.Provider>
  )
}

export function useSiteSettings(): SiteSettingsContextValue {
  const ctx = React.useContext(SiteSettingsContext)
  if (!ctx) throw new Error('useSiteSettings must be used within a SiteSettingsProvider')
  return ctx
}
