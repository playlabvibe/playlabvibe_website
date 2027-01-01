/**
 * Adapted from React Frame — Navbar 01 (https://reactframe.com/r/header-simple.json)
 * Customized for PlayLab Vibe with React Router, framer-motion, BrandLogo,
 * ThemeSwitcher, sticky scroll behavior, and responsive mobile drawer.
 */
import * as React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { BrandLogo } from '@/components/common/BrandLogo'
import { ThemeSwitcher } from '@/components/common/ThemeSwitcher'
import { NAV_LINKS } from '@/lib/constants'
import { useSiteSettings } from '@/contexts/SiteSettingsContext'
import { cn } from '@/lib/utils'

const PANEL_SPRING = { type: 'spring' as const, damping: 30, stiffness: 320, mass: 0.8 }

export function Navbar() {
  const { pathname } = useLocation()
  const { settings } = useSiteSettings()
  const [isOpen, setIsOpen] = React.useState(false)
  const [scrolled, setScrolled] = React.useState(false)

  const close = React.useCallback(() => setIsOpen(false), [])

  const scrollToTop = React.useCallback((behavior: ScrollBehavior = 'smooth') => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: prefersReduced ? 'auto' : behavior,
    })
  }, [])

  const handleNavClick = React.useCallback(
    (to: string) => {
      close()
      scrollToTop(pathname === to ? 'smooth' : 'instant')
    },
    [close, pathname, scrollToTop],
  )

  const handleNavbarBarClick = React.useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      const target = event.target instanceof Element ? event.target : null
      if (!target || !event.currentTarget.contains(target)) return
      if (
        target.closest(
          'a, button, [role="button"], [role="menuitem"], [role="menu"], input, select, textarea',
        )
      ) {
        return
      }
      if (window.scrollY > 0) {
        scrollToTop('smooth')
      }
    },
    [scrollToTop],
  )

  React.useEffect(() => {
    close()
  }, [pathname, close])

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const isActive = (to: string) =>
    to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`)

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-[1000] w-full px-3 pt-3 sm:px-5 sm:pt-4">
        <div className="pointer-events-auto mx-auto max-w-6xl">
          <div
            onClick={handleNavbarBarClick}
            className={cn(
              'relative z-[2] flex h-[68px] items-center justify-between rounded-full border px-4 sm:px-6 transition-all duration-200',
              'bg-[var(--bg-primary)]/95 backdrop-blur-md',
              scrolled
                ? 'border-[var(--border-secondary)] shadow-[0_8px_30px_rgba(0,0,0,0.08)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.5)]'
                : 'border-[var(--border-primary)]',
            )}
          >
            {/* Left: Brand Logo */}
            <BrandLogo
              to="/"
              size="sm"
              lightSrc={settings.branding.lightLogoUrl}
              darkSrc={settings.branding.darkLogoUrl}
              alt={settings.general.siteName}
              onClick={() => handleNavClick('/')}
            />

            {/* Center: Navigation Links (Desktop) */}
            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex absolute left-1/2 -translate-x-1/2 items-center gap-7"
            >
              {NAV_LINKS.map((item) => {
                const active = isActive(item.to)
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => handleNavClick(item.to)}
                    className={cn(
                      'relative flex items-center gap-1.5 whitespace-nowrap text-[14px] transition-colors duration-150 select-none py-1',
                      active
                        ? 'font-semibold text-[var(--text-primary)]'
                        : 'font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-active-dot"
                        className="h-1.5 w-1.5 rounded-full bg-[var(--color-primary)]"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      />
                    )}
                    {item.label}
                  </Link>
                )
              })}
            </nav>

            {/* Right: Theme Switcher + CTA + Mobile Hamburger */}
            <div className="flex shrink-0 items-center gap-2.5">
              <ThemeSwitcher />

              <motion.div
                whileHover={{ opacity: 0.9 }}
                whileTap={{ scale: 0.96 }}
                transition={{ duration: 0.14 }}
                className="hidden sm:block"
              >
                <Link
                  to="/contact"
                  onClick={() => handleNavClick('/contact')}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[var(--color-primary)] px-5 text-[13.5px] font-semibold whitespace-nowrap text-[var(--color-primary-ink)] transition-colors hover:bg-[var(--color-primary-hover)]"
                >
                  Get Started
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </motion.div>

              <motion.button
                type="button"
                onClick={() => setIsOpen((o) => !o)}
                whileTap={{ scale: 0.9 }}
                transition={{ duration: 0.12 }}
                aria-label={isOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={isOpen}
                aria-controls="mobile-nav-panel"
                className="relative flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border-primary)] bg-[var(--bg-secondary)] lg:hidden"
              >
                <motion.span
                  animate={{ rotate: isOpen ? 45 : 0, y: isOpen ? 0 : -3.5 }}
                  transition={{ type: 'spring', damping: 22, stiffness: 300 }}
                  className="absolute block h-[1.5px] w-[17px] rounded-full bg-[var(--text-primary)]"
                />
                <motion.span
                  animate={{ rotate: isOpen ? -45 : 0, y: isOpen ? 0 : 3.5 }}
                  transition={{ type: 'spring', damping: 22, stiffness: 300 }}
                  className="absolute block h-[1.5px] w-[17px] rounded-full bg-[var(--text-primary)]"
                />
              </motion.button>
            </div>
          </div>

          {/* Mobile / Tablet Dropdown Panel */}
          <AnimatePresence>
            {isOpen && (
              <motion.div
                id="mobile-nav-panel"
                initial={{ opacity: 0, y: -8, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                exit={{ opacity: 0, y: -8, height: 0 }}
                transition={PANEL_SPRING}
                className="relative z-[1] mt-2 overflow-hidden rounded-3xl border border-[var(--border-primary)] bg-[var(--bg-card)] shadow-xl lg:hidden"
              >
                <nav aria-label="Mobile navigation" className="flex flex-col px-5 py-3">
                  {NAV_LINKS.map((item, i) => {
                    const active = isActive(item.to)
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => handleNavClick(item.to)}
                        className={cn(
                          'flex items-center gap-2 py-3.5 text-[15px] transition-colors',
                          i < NAV_LINKS.length - 1 && 'border-b border-[var(--border-primary)]',
                          active
                            ? 'font-semibold text-[var(--text-primary)]'
                            : 'font-medium text-[var(--text-secondary)]',
                        )}
                      >
                        {active && (
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-primary)]" />
                        )}
                        {item.label}
                      </Link>
                    )
                  })}
                  <div className="pt-4 pb-2 sm:hidden">
                    <Link
                      to="/contact"
                      onClick={() => handleNavClick('/contact')}
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] text-sm font-semibold text-[var(--color-primary-ink)]"
                    >
                      Get Started
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </nav>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>
      <div aria-hidden="true" className="h-[80px] shrink-0 sm:h-[84px]" />
    </>
  )
}
