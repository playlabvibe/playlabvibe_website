/**
 * Adapted from React Frame — Footer Premium / Footer 1 (https://reactframe.com/r/footer-premium.json)
 * Customized for PlayLab Vibe with React Router, BrandLogo, dynamic site_settings,
 * and automatic light/dark theme styling.
 */
import { Link } from 'react-router-dom'
import { Mail, MapPin } from 'lucide-react'
import { BrandLogo } from '@/components/common/BrandLogo'
import { useSiteSettings } from '@/contexts/SiteSettingsContext'
import { sanitizeUrl } from '@/lib/utils'

type SocialPlatform = 'github' | 'x' | 'linkedin' | 'instagram' | 'youtube'

function SocialIcon({ platform, size = 15 }: { platform: SocialPlatform; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': true as const }
  switch (platform) {
    case 'x':
      return (
        <svg {...common}>
          <path d="M4 3h3.6l4 5.4L16.1 3H19l-6 7.1L19.5 21h-3.6l-4.3-5.8L6.2 21H3.3l6.4-7.5L4 3z" />
        </svg>
      )
    case 'youtube':
      return (
        <svg {...common}>
          <path d="M21.6 7.6c-.2-1-1-1.8-2-2C17.9 5.2 12 5.2 12 5.2s-5.9 0-7.6.4c-1 .2-1.8 1-2 2C2 9.3 2 12 2 12s0 2.7.4 4.4c.2 1 1 1.8 2 2 1.7.4 7.6.4 7.6.4s5.9 0 7.6-.4c1-.2 1.8-1 2-2 .4-1.7.4-4.4.4-4.4s0-2.7-.4-4.4zM10 15.5v-7l6 3.5-6 3.5z" />
        </svg>
      )
    case 'instagram':
      return (
        <svg {...common}>
          <path d="M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3H8zm4 3.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM17.4 6a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2z" />
        </svg>
      )
    case 'linkedin':
      return (
        <svg {...common}>
          <path d="M5 3.5A1.8 1.8 0 1 0 5 7a1.8 1.8 0 0 0 0-3.5zM3.4 9h3.2v11.5H3.4V9zM9.7 9h3.1v1.6h.05c.43-.8 1.5-1.65 3.05-1.65 3.27 0 3.87 2.15 3.87 4.95v6.6h-3.2v-5.85c0-1.4-.02-3.2-1.95-3.2-1.95 0-2.25 1.52-2.25 3.1v5.95H9.7V9z" />
        </svg>
      )
    case 'github':
      return (
        <svg {...common}>
          <path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.3-3.4-1.3-.5-1.1-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.7.4-1.1.6-1.4-2.3-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.5-1.3.1-2.6 0 0 .9-.3 2.7 1a9.5 9.5 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .6 1.3.2 2.3.1 2.6.6.7 1 1.6 1 2.7 0 3.9-2.3 4.7-4.6 5 .4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A10 10 0 0 0 12 2z" />
        </svg>
      )
  }
}

const SOCIAL_LABELS: Record<SocialPlatform, string> = {
  github: 'GitHub',
  x: 'X',
  linkedin: 'LinkedIn',
  instagram: 'Instagram',
  youtube: 'YouTube',
}

const FOOTER_COLUMNS = [
  {
    title: 'Navigation',
    links: [
      { label: 'Home', to: '/' },
      { label: 'Projects', to: '/projects' },
      { label: 'Services', to: '/services' },
      { label: 'About', to: '/about' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Blog', to: '/blog' },
      { label: 'Contact', to: '/contact' },
      { label: 'Admin Portal', to: '/admin' },
    ],
  },
]

export function Footer() {
  const { settings } = useSiteSettings()

  const socials = (['github', 'x', 'linkedin', 'instagram', 'youtube'] as SocialPlatform[])
    .map((platform) => ({ platform, url: sanitizeUrl(settings.social[platform]) }))
    .filter((item): item is { platform: SocialPlatform; url: string } => Boolean(item.url))

  return (
    <footer className="w-full border-t border-[var(--border-primary)] bg-[var(--bg-primary)]">
      <div className="mx-auto flex w-full max-w-6xl flex-col justify-between gap-12 px-5 py-16 md:flex-row md:gap-8 sm:px-6 lg:px-8">
        {/* Left brand column */}
        <div className="flex max-w-[360px] shrink-0 flex-col items-start">
          <BrandLogo
            to="/"
            size="md"
            lightSrc={settings.branding.lightLogoUrl}
            darkSrc={settings.branding.darkLogoUrl}
            alt={settings.general.siteName}
          />

          {settings.general.availabilityText && (
            <Link
              to="/contact"
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-[var(--border-primary)] bg-[var(--bg-secondary)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--color-primary)]/50"
            >
              <span className="h-2 w-2 rounded-full bg-[var(--color-primary)]" />
              {settings.general.availabilityText}
            </Link>
          )}

          <p className="mt-4 max-w-[300px] text-sm leading-relaxed text-[var(--text-secondary)]">
            {settings.footer.description}
          </p>

          <div className="mt-5 flex flex-col gap-2 text-sm text-[var(--text-secondary)]">
            {settings.general.contactEmail && (
              <a
                href={`mailto:${settings.general.contactEmail}`}
                className="inline-flex items-center gap-2 transition-colors hover:text-[var(--text-primary)]"
              >
                <Mail className="h-4 w-4 text-[var(--color-primary)]" />
                {settings.general.contactEmail}
              </a>
            )}
            {settings.general.location && (
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[var(--text-muted)]" />
                {settings.general.location}
              </span>
            )}
          </div>

          {socials.length > 0 && (
            <div className="mt-5 flex gap-2.5">
              {socials.map((s) => (
                <a
                  key={s.platform}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={SOCIAL_LABELS[s.platform]}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-primary)] bg-[var(--bg-secondary)] text-[var(--text-primary)] transition-colors hover:border-[var(--color-primary)]/60 hover:text-[var(--color-primary)]"
                >
                  <SocialIcon platform={s.platform} />
                </a>
              ))}
            </div>
          )}

          <p className="mt-6 text-xs text-[var(--text-muted)]">{settings.footer.copyrightText}</p>
        </div>

        {/* Right columns */}
        <div className="flex flex-wrap gap-12 sm:gap-16 md:pt-2">
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title} className="min-w-[130px]">
              <p className="text-sm font-semibold text-[var(--text-primary)]">{col.title}</p>
              <div className="mt-4 flex flex-col gap-3">
                {col.links.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </footer>
  )
}
