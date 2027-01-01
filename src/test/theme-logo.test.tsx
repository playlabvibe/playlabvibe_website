import { describe, expect, it, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ThemeProvider, useTheme } from '@/contexts/ThemeContext'
import { BrandLogo } from '@/components/common/BrandLogo'
import { DARK_LOGO_PATH, LIGHT_LOGO_PATH, THEME_STORAGE_KEY } from '@/lib/constants'

function ThemeHarness() {
  const { theme, resolvedTheme, setTheme } = useTheme()
  return (
    <div>
      <span data-testid="theme">{theme}</span>
      <span data-testid="resolved">{resolvedTheme}</span>
      <BrandLogo alt="PlayLab Vibe" />
      <button onClick={() => setTheme('light')}>Set Light</button>
      <button onClick={() => setTheme('dark')}>Set Dark</button>
      <button onClick={() => setTheme('system')}>Set System</button>
    </div>
  )
}

describe('ThemeContext & BrandLogo', () => {
  beforeEach(() => {
    window.localStorage.clear()
    document.documentElement.removeAttribute('data-theme')
  })

  it('switches between light and dark themes, persists preference, and swaps logo assets', () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <ThemeHarness />
        </ThemeProvider>
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByText('Set Light'))
    expect(screen.getByTestId('theme')).toHaveTextContent('light')
    expect(document.documentElement.getAttribute('data-theme')).toBe('light')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
    expect(screen.getByAltText('PlayLab Vibe').getAttribute('src')).toBe(LIGHT_LOGO_PATH)

    fireEvent.click(screen.getByText('Set Dark'))
    expect(screen.getByTestId('theme')).toHaveTextContent('dark')
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    expect(screen.getByAltText('PlayLab Vibe').getAttribute('src')).toBe(DARK_LOGO_PATH)

    fireEvent.click(screen.getByText('Set System'))
    expect(screen.getByTestId('theme')).toHaveTextContent('system')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('system')
  })
})
