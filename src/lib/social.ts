import type { SocialLinkItem, SocialPlatformIcon, SocialSettings } from '@/types/database'

export interface SocialPlatformMeta {
  id: SocialPlatformIcon
  label: string
  placeholder: string
}

export const SOCIAL_PLATFORMS: readonly SocialPlatformMeta[] = [
  { id: 'github', label: 'GitHub', placeholder: 'https://github.com/playlabvibe' },
  { id: 'x', label: 'X', placeholder: 'https://x.com/playlabvibe' },
  { id: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/company/playlabvibe' },
  { id: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/playlabvibe' },
  { id: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/@playlabvibe' },
  { id: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/playlabvibe' },
  { id: 'tiktok', label: 'TikTok', placeholder: 'https://tiktok.com/@playlabvibe' },
  { id: 'discord', label: 'Discord', placeholder: 'https://discord.gg/your-invite' },
  { id: 'telegram', label: 'Telegram', placeholder: 'https://t.me/playlabvibe' },
  { id: 'threads', label: 'Threads', placeholder: 'https://threads.net/@playlabvibe' },
  { id: 'dribbble', label: 'Dribbble', placeholder: 'https://dribbble.com/playlabvibe' },
  { id: 'behance', label: 'Behance', placeholder: 'https://behance.net/playlabvibe' },
  { id: 'twitch', label: 'Twitch', placeholder: 'https://twitch.tv/playlabvibe' },
  { id: 'whatsapp', label: 'WhatsApp', placeholder: 'https://wa.me/15551234567' },
  { id: 'email', label: 'Email', placeholder: 'mailto:hello@playlabvibe.com' },
  { id: 'globe', label: 'Website', placeholder: 'https://yourwebsite.com' },
  { id: 'link', label: 'Custom Link', placeholder: 'https://example.com' },
] as const

const PLATFORM_MAP = new Map<SocialPlatformIcon, SocialPlatformMeta>(
  SOCIAL_PLATFORMS.map((platform) => [platform.id, platform]),
)

const DEFAULT_PLATFORM_META = PLATFORM_MAP.get('link')!

export function isSocialPlatformIcon(value: unknown): value is SocialPlatformIcon {
  return typeof value === 'string' && PLATFORM_MAP.has(value as SocialPlatformIcon)
}

export function getSocialPlatformMeta(icon: SocialPlatformIcon): SocialPlatformMeta {
  return PLATFORM_MAP.get(icon) ?? DEFAULT_PLATFORM_META
}

export function createSocialLinkId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `social-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function capitalizeLabel(key: string): string {
  const trimmed = key.trim()
  if (!trimmed) return DEFAULT_PLATFORM_META.label
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1)
}

export function normalizeSocialSettings(raw: unknown): SocialSettings {
  if (!raw || typeof raw !== 'object') {
    return { links: [] }
  }

  const record = raw as Record<string, unknown>

  // New dynamic format: { links: SocialLinkItem[] }
  if (Array.isArray(record.links)) {
    const links: SocialLinkItem[] = []
    record.links.forEach((entry, idx) => {
      if (!entry || typeof entry !== 'object') return
      const item = entry as Record<string, unknown>
      const icon: SocialPlatformIcon = isSocialPlatformIcon(item.icon) ? item.icon : 'link'
      const id =
        typeof item.id === 'string' && item.id.trim().length > 0
          ? item.id.trim()
          : `social-${idx}`
      const rawLabel = typeof item.label === 'string' ? item.label.trim() : ''
      const label = rawLabel || getSocialPlatformMeta(icon).label
      const url = typeof item.url === 'string' ? item.url.trim() : ''
      links.push({ id, label, url, icon })
    })
    return { links }
  }

  // Legacy flat object format: { github: "https://...", x: "https://...", ... }
  const links: SocialLinkItem[] = []
  Object.entries(record).forEach(([key, val], index) => {
    if (typeof val !== 'string') return
    const url = val.trim()
    if (!url) return

    const lowerKey = key.trim().toLowerCase()
    const normalizedKey = lowerKey === 'twitter' ? 'x' : lowerKey
    const isKnown = isSocialPlatformIcon(normalizedKey)
    const icon: SocialPlatformIcon = isKnown ? normalizedKey : 'link'
    const label = isKnown ? getSocialPlatformMeta(icon).label : capitalizeLabel(key)

    links.push({
      id: lowerKey || `social-${index}`,
      label,
      url,
      icon,
    })
  })

  return { links }
}
