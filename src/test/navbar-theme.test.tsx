import { describe, expect, it, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ThemeProvider } from '@/contexts/ThemeContext'
import { SiteSettingsProvider } from '@/contexts/SiteSettingsContext'
import { THEME_STORAGE_KEY } from '@/lib/constants'
import { Navbar } from '@/components/navigation/Navbar'

function renderNavbar(initialPath = '/') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <ThemeProvider>
        <SiteSettingsProvider>
          <Navbar />
        </SiteSettingsProvider>
      </ThemeProvider>
    </MemoryRouter>,
  )
}

function setScrollY(value: number) {
  Object.defineProperty(window, 'scrollY', {
    configurable: true,
    writable: true,
    value,
  })
}

describe('Navbar & ThemeSwitcher behavior', () => {
  const scrollToMock = vi.fn()

  beforeEach(() => {
    window.localStorage.clear()
    document.documentElement.removeAttribute('data-theme')
    document.body.removeAttribute('data-scroll-locked')
    scrollToMock.mockReset()
    window.scrollTo = scrollToMock as unknown as typeof window.scrollTo
    setScrollY(0)
  })

  it('uses fixed positioning so the header stays visible instead of sticky', () => {
    renderNavbar('/')
    const header = screen.getByRole('banner')
    expect(header.className).toContain('fixed')
    expect(header.className).not.toContain('sticky')
  })

  it('smoothly scrolls to top when clicking the active route link or brand logo while scrolled down', () => {
    setScrollY(1200)
    renderNavbar('/')

    fireEvent.click(screen.getByRole('link', { name: 'Home' }))
    expect(scrollToMock).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'smooth' })

    scrollToMock.mockReset()
    fireEvent.click(screen.getByRole('link', { name: /PlayLab Vibe — Go to homepage/i }))
    expect(scrollToMock).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'smooth' })
  })

  it('immediately scrolls to top when navigating to a different route', () => {
    setScrollY(1200)
    renderNavbar('/')

    fireEvent.click(screen.getByRole('link', { name: 'Projects' }))
    expect(scrollToMock).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'instant' })
  })

  it('scrolls smoothly to top when clicking empty navbar bar surface while scrolled down', () => {
    renderNavbar('/')
    const header = screen.getByRole('banner')
    const navBar = header.firstElementChild?.firstElementChild as HTMLElement

    setScrollY(0)
    fireEvent.click(navBar)
    expect(scrollToMock).not.toHaveBeenCalled()

    setScrollY(900)
    fireEvent.click(navBar)
    expect(scrollToMock).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'smooth' })
  })

  it('switches themes without locking body scroll, hiding header, or scrolling to top', async () => {
    setScrollY(900)
    renderNavbar('/')

    const header = screen.getByRole('banner')
    const trigger = screen.getByRole('button', { name: /Theme switcher/i })

    // Initial matchMedia mock resolves to light, so switch to Dark first to verify a real transition
    fireEvent.keyDown(trigger, { key: 'Enter' })
    const darkItem = await screen.findByRole('menuitem', { name: 'Dark' })
    expect(document.body.hasAttribute('data-scroll-locked')).toBe(false)

    fireEvent.click(darkItem)
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    expect(document.body.hasAttribute('data-scroll-locked')).toBe(false)
    expect(scrollToMock).not.toHaveBeenCalled()
    expect(header).toBeVisible()

    // Wait for Radix FocusScope unmount focus restoration before reopening
    await waitFor(() => expect(document.activeElement).toBe(trigger))

    fireEvent.keyDown(trigger, { key: 'Enter' })
    const lightItem = await screen.findByRole('menuitem', { name: 'Light' })
    expect(document.body.hasAttribute('data-scroll-locked')).toBe(false)

    fireEvent.click(lightItem)
    expect(document.documentElement.getAttribute('data-theme')).toBe('light')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
    expect(document.body.hasAttribute('data-scroll-locked')).toBe(false)
    expect(scrollToMock).not.toHaveBeenCalled()
    expect(header).toBeVisible()
  })
})
