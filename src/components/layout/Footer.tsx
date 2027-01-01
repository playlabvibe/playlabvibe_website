/**
 * Adapted from React Frame — Footer Premium / Footer 1 (https://reactframe.com/r/footer-premium.json)
 * Customized for PlayLab Vibe with React Router, BrandLogo, dynamic site_settings,
 * and automatic light/dark theme styling.
 */
import { Link } from 'react-router-dom'
import { Mail, MapPin } from 'lucide-react'
import { BrandLogo } from '@/components/common/BrandLogo'
import { SocialIcon } from '@/components/common/SocialIcon'
import { useSiteSettings } from '@/contexts/SiteSettingsContext'
import { getSocialPlatformMeta } from '@/lib/social'
import { sanitizeUrl } from '@/lib/utils'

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

  const socials = (settings.social?.links ?? [])
    .map((item) => ({
      ...item,
      safeUrl: sanitizeUrl(item.url),
      displayLabel: item.label.trim() || getSocialPlatformMeta(item.icon).label,
    }))
    .filter((item): item is typeof item & { safeUrl: string } => Boolean(item.safeUrl))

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
            <div className="mt-5 flex flex-wrap gap-2.5">
              {socials.map((s) => {
                const isMailto = s.safeUrl.startsWith('mailto:')
                return (
                  <a
                    key={s.id}
                    href={s.safeUrl}
                    target={isMailto ? undefined : '_blank'}
                    rel={isMailto ? undefined : 'noopener noreferrer'}
                    aria-label={s.displayLabel}
                    title={s.displayLabel}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-primary)] bg-[var(--bg-secondary)] text-[var(--text-primary)] transition-colors hover:border-[var(--color-primary)]/60 hover:text-[var(--color-primary)]"
                  >
                    <SocialIcon icon={s.icon} />
                  </a>
                )
              })}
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
