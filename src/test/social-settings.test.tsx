import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { toast } from 'sonner'
import { Footer } from '@/components/layout/Footer'
import { ThemeProvider } from '@/contexts/ThemeContext'
import { DEFAULT_SITE_SETTINGS } from '@/lib/constants'
import { normalizeSocialSettings } from '@/lib/social'
import { AdminSettingsPage } from '@/pages/admin/AdminSettingsPage'
import { mergeSiteSettings, saveSiteSetting } from '@/services/settings.service'
import type { SiteSettingsMap } from '@/types/database'

const mockRefresh = vi.fn().mockResolvedValue(undefined)
let mockSettings: SiteSettingsMap = DEFAULT_SITE_SETTINGS

vi.mock('@/contexts/SiteSettingsContext', () => ({
  useSiteSettings: () => ({
    settings: mockSettings,
    loading: false,
    refresh: mockRefresh,
  }),
}))

vi.mock('@/services/settings.service', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/services/settings.service')>()
  return {
    ...actual,
    saveSiteSetting: vi.fn().mockResolvedValue(undefined),
  }
})

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

function cloneDefaultSettings(socialOverride?: SiteSettingsMap['social']): SiteSettingsMap {
  return {
    ...DEFAULT_SITE_SETTINGS,
    general: { ...DEFAULT_SITE_SETTINGS.general },
    branding: { ...DEFAULT_SITE_SETTINGS.branding },
    social: socialOverride
      ? { links: socialOverride.links.map((item) => ({ ...item })) }
      : { links: DEFAULT_SITE_SETTINGS.social.links.map((item) => ({ ...item })) },
    seo: { ...DEFAULT_SITE_SETTINGS.seo },
    homepage: { ...DEFAULT_SITE_SETTINGS.homepage },
    footer: { ...DEFAULT_SITE_SETTINGS.footer },
  }
}

function renderFooter() {
  return render(
    <MemoryRouter>
      <ThemeProvider>
        <Footer />
      </ThemeProvider>
    </MemoryRouter>,
  )
}

function renderAdminSettings() {
  return render(
    <MemoryRouter>
      <ThemeProvider>
        <AdminSettingsPage />
      </ThemeProvider>
    </MemoryRouter>,
  )
}

function openSocialTab() {
  const tab = screen.getByRole('tab', { name: 'Social' })
  fireEvent.mouseDown(tab, { button: 0, ctrlKey: false })
  fireEvent.click(tab)
}

describe('normalizeSocialSettings & mergeSiteSettings', () => {
  it('migrates legacy flat social object into dynamic links and skips empty entries', () => {
    const result = normalizeSocialSettings({
      github: 'https://github.com/playlabvibe',
      x: 'https://x.com/playlabvibe',
      linkedin: 'https://linkedin.com/company/playlabvibe',
      instagram: '',
      youtube: '   ',
      twitter: 'https://twitter.com/legacy',
      portfolio: 'https://example.com',
    })

    expect(result.links).toEqual([
      { id: 'github', label: 'GitHub', url: 'https://github.com/playlabvibe', icon: 'github' },
      { id: 'x', label: 'X', url: 'https://x.com/playlabvibe', icon: 'x' },
      {
        id: 'linkedin',
        label: 'LinkedIn',
        url: 'https://linkedin.com/company/playlabvibe',
        icon: 'linkedin',
      },
      { id: 'twitter', label: 'X', url: 'https://twitter.com/legacy', icon: 'x' },
      { id: 'portfolio', label: 'Portfolio', url: 'https://example.com', icon: 'link' },
    ])
  })

  it('preserves dynamic links format including custom platforms', () => {
    const merged = mergeSiteSettings([
      {
        key: 'social',
        value: {
          links: [
            { id: 'fb-1', label: 'Facebook Page', url: 'https://facebook.com/playlab', icon: 'facebook' },
            { id: 'dc-1', label: 'Discord Community', url: 'https://discord.gg/playlab', icon: 'discord' },
            { id: 'tt-1', label: 'TikTok', url: 'https://tiktok.com/@playlab', icon: 'tiktok' },
            { id: 'custom-1', label: '', url: 'https://custom.example.com', icon: 'unknown' },
          ],
        },
      },
    ])

    expect(merged.social.links).toEqual([
      { id: 'fb-1', label: 'Facebook Page', url: 'https://facebook.com/playlab', icon: 'facebook' },
      { id: 'dc-1', label: 'Discord Community', url: 'https://discord.gg/playlab', icon: 'discord' },
      { id: 'tt-1', label: 'TikTok', url: 'https://tiktok.com/@playlab', icon: 'tiktok' },
      { id: 'custom-1', label: 'Custom Link', url: 'https://custom.example.com', icon: 'link' },
    ])
  })

  it('preserves explicitly empty links array without reverting to defaults', () => {
    const merged = mergeSiteSettings([
      {
        key: 'social',
        value: { links: [] },
      },
    ])

    expect(merged.social.links).toEqual([])
  })

  it('falls back to DEFAULT_SITE_SETTINGS.social when no social row exists', () => {
    const merged = mergeSiteSettings([])
    expect(merged.social.links).toEqual(DEFAULT_SITE_SETTINGS.social.links)
  })
})

describe('Footer dynamic social links', () => {
  beforeEach(() => {
    mockSettings = cloneDefaultSettings()
  })

  it('renders dynamic social links, handles mailto without target=_blank, and drops unsafe URLs', () => {
    mockSettings = cloneDefaultSettings({
      links: [
        { id: 'fb', label: 'Facebook', url: 'https://facebook.com/playlabvibe', icon: 'facebook' },
        { id: 'dc', label: 'Discord Server', url: 'https://discord.gg/playlabvibe', icon: 'discord' },
        { id: 'mail', label: 'Direct Email', url: 'mailto:hello@playlabvibe.com', icon: 'email' },
        { id: 'bad', label: 'Unsafe', url: 'javascript:alert(1)', icon: 'link' },
      ],
    })

    renderFooter()

    const fb = screen.getByRole('link', { name: 'Facebook' })
    expect(fb).toHaveAttribute('href', 'https://facebook.com/playlabvibe')
    expect(fb).toHaveAttribute('target', '_blank')
    expect(fb).toHaveAttribute('rel', 'noopener noreferrer')

    const dc = screen.getByRole('link', { name: 'Discord Server' })
    expect(dc).toHaveAttribute('href', 'https://discord.gg/playlabvibe')

    const mail = screen.getByRole('link', { name: 'Direct Email' })
    expect(mail).toHaveAttribute('href', 'mailto:hello@playlabvibe.com')
    expect(mail).not.toHaveAttribute('target')

    expect(screen.queryByRole('link', { name: 'Unsafe' })).not.toBeInTheDocument()
  })

  it('renders no social links when links array is empty', () => {
    mockSettings = cloneDefaultSettings({ links: [] })
    renderFooter()

    expect(screen.queryByRole('link', { name: 'GitHub' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'X' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'LinkedIn' })).not.toBeInTheDocument()
  })
})

describe('AdminSettingsPage dynamic Social tab', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockSettings = cloneDefaultSettings({
      links: [
        { id: 'gh', label: 'GitHub', url: 'https://github.com/playlabvibe', icon: 'github' },
        { id: 'x1', label: 'X', url: 'https://x.com/playlabvibe', icon: 'x' },
      ],
    })
  })

  it('allows adding, editing, reordering, deleting, and saving dynamic social links', async () => {
    renderAdminSettings()
    openSocialTab()

    // Existing links render
    expect(screen.getByDisplayValue('https://github.com/playlabvibe')).toBeInTheDocument()
    expect(screen.getByDisplayValue('https://x.com/playlabvibe')).toBeInTheDocument()

    // Add a new link
    fireEvent.click(screen.getByRole('button', { name: /Add Social Link/i }))
    expect(screen.getByText('Unsaved changes')).toBeInTheDocument()

    // Validation blocks saving when newly added URL is empty
    fireEvent.click(screen.getByRole('button', { name: /Save Social Links/i }))
    expect(saveSiteSetting).not.toHaveBeenCalled()
    expect(toast.error).toHaveBeenCalled()

    // Fill invalid URL shows inline error and blocks save
    const labelInput = screen.getByLabelText('Label for social link 3')
    const urlInput = screen.getByLabelText('URL for social link 3')
    fireEvent.change(labelInput, { target: { value: 'Community' } })
    fireEvent.change(urlInput, { target: { value: 'javascript:alert(1)' } })
    expect(
      screen.getByText(/Enter a valid URL starting with https:\/\/, http:\/\/, or mailto:\./i),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Save Social Links/i }))
    expect(saveSiteSetting).not.toHaveBeenCalled()

    // Provide valid URL
    fireEvent.change(urlInput, { target: { value: 'https://linkedin.com/company/playlabvibe' } })

    // Move third item up to second
    const moveUpButtons = screen.getAllByRole('button', { name: 'Move social link up' })
    fireEvent.click(moveUpButtons[2])

    // Delete the X link
    fireEvent.click(screen.getByRole('button', { name: 'Delete X' }))

    // Save social settings
    fireEvent.click(screen.getByRole('button', { name: /Save Social Links/i }))

    await waitFor(() => {
      expect(saveSiteSetting).toHaveBeenCalledTimes(1)
    })

    const [savedKey, savedValue] = vi.mocked(saveSiteSetting).mock.calls[0]
    expect(savedKey).toBe('social')
    expect(savedValue).toEqual({
      links: [
        { id: 'gh', label: 'GitHub', url: 'https://github.com/playlabvibe', icon: 'github' },
        {
          id: expect.any(String),
          label: 'Community',
          url: 'https://linkedin.com/company/playlabvibe',
          icon: 'linkedin',
        },
      ],
    })
    expect(mockRefresh).toHaveBeenCalledTimes(1)
    expect(toast.success).toHaveBeenCalledWith('Saved social settings')
  })

  it('allows deleting all social links and saving an empty list', async () => {
    renderAdminSettings()
    openSocialTab()

    fireEvent.click(screen.getByRole('button', { name: 'Delete GitHub' }))
    fireEvent.click(screen.getByRole('button', { name: 'Delete X' }))

    expect(
      screen.getByText(/No social links configured yet\./i),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Save Social Links/i }))

    await waitFor(() => {
      expect(saveSiteSetting).toHaveBeenCalledWith('social', { links: [] })
    })
  })
})
