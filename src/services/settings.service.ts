import { DEFAULT_SITE_SETTINGS } from '@/lib/constants'
import { normalizeSocialSettings } from '@/lib/social'
import { isSupabaseConfigured, requireSupabase } from '@/lib/supabase'
import type { SiteSettingsMap } from '@/types/database'

let cachedSettings: { data: SiteSettingsMap; expiresAt: number } | null = null
const CACHE_TTL_MS = 60_000

export function mergeSiteSettings(
  rows: Array<{ key: string; value: Record<string, unknown> }>,
): SiteSettingsMap {
  const merged: SiteSettingsMap = {
    general: { ...DEFAULT_SITE_SETTINGS.general },
    branding: { ...DEFAULT_SITE_SETTINGS.branding },
    social: {
      links: DEFAULT_SITE_SETTINGS.social.links.map((item) => ({ ...item })),
    },
    seo: { ...DEFAULT_SITE_SETTINGS.seo },
    homepage: { ...DEFAULT_SITE_SETTINGS.homepage },
    footer: { ...DEFAULT_SITE_SETTINGS.footer },
  }

  for (const row of rows) {
    if (row.key in merged && row.value && typeof row.value === 'object') {
      if (row.key === 'social') {
        merged.social = normalizeSocialSettings(row.value)
      } else {
        const key = row.key as keyof SiteSettingsMap
        merged[key] = { ...merged[key], ...row.value } as never
      }
    }
  }

  return merged
}

export async function getPublicSiteSettings(forceRefresh = false): Promise<SiteSettingsMap> {
  if (!isSupabaseConfigured) {
    return DEFAULT_SITE_SETTINGS
  }
  if (!forceRefresh && cachedSettings && cachedSettings.expiresAt > Date.now()) {
    return cachedSettings.data
  }

  const client = requireSupabase()
  const { data, error } = await client.from('site_settings').select('key, value')
  if (error) throw new Error(error.message)

  const merged = mergeSiteSettings(
    (data ?? []) as Array<{ key: string; value: Record<string, unknown> }>,
  )
  cachedSettings = { data: merged, expiresAt: Date.now() + CACHE_TTL_MS }
  return merged
}

export async function saveSiteSetting<K extends keyof SiteSettingsMap>(
  key: K,
  value: SiteSettingsMap[K],
): Promise<void> {
  const client = requireSupabase()
  const { error } = await client
    .from('site_settings')
    .upsert({ key, value }, { onConflict: 'key' })
  if (error) throw new Error(error.message)
  cachedSettings = null
}

export function clearSiteSettingsCache() {
  cachedSettings = null
}
