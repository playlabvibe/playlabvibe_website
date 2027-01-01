import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { SeoHead } from '@/components/common/SeoHead'
import { ImageUploader } from '@/components/common/ImageUploader'
import { SocialIcon } from '@/components/common/SocialIcon'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useSiteSettings } from '@/contexts/SiteSettingsContext'
import {
  SOCIAL_PLATFORMS,
  createSocialLinkId,
  getSocialPlatformMeta,
} from '@/lib/social'
import { sanitizeUrl } from '@/lib/utils'
import { saveSiteSetting } from '@/services/settings.service'
import type { SiteSettingsMap, SocialLinkItem, SocialPlatformIcon } from '@/types/database'

export function AdminSettingsPage() {
  const { settings, refresh } = useSiteSettings()
  const [draft, setDraft] = useState<SiteSettingsMap>(settings)
  const [savingKey, setSavingKey] = useState<keyof SiteSettingsMap | null>(null)

  useEffect(() => {
    setDraft(settings)
  }, [settings])

  const hasUnsavedSocialChanges =
    JSON.stringify(draft.social) !== JSON.stringify(settings.social)

  const addSocialLink = () => {
    setDraft((d) => {
      const existingIcons = new Set(d.social.links.map((item) => item.icon))
      const nextPlatform =
        SOCIAL_PLATFORMS.find((p) => !existingIcons.has(p.id)) ??
        getSocialPlatformMeta('link')
      const nextItem: SocialLinkItem = {
        id: createSocialLinkId(),
        icon: nextPlatform.id,
        label: nextPlatform.label,
        url: '',
      }
      return {
        ...d,
        social: {
          links: [...d.social.links, nextItem],
        },
      }
    })
  }

  const updateSocialLink = (
    id: string,
    patch: Partial<Omit<SocialLinkItem, 'id'>>,
  ) => {
    setDraft((d) => ({
      ...d,
      social: {
        links: d.social.links.map((item) => {
          if (item.id !== id) return item
          if (patch.icon && patch.icon !== item.icon) {
            const prevDefaultLabel = getSocialPlatformMeta(item.icon).label
            const nextDefaultLabel = getSocialPlatformMeta(patch.icon).label
            const shouldAutoUpdateLabel =
              !item.label.trim() || item.label.trim() === prevDefaultLabel
            return {
              ...item,
              ...patch,
              label:
                patch.label !== undefined
                  ? patch.label
                  : shouldAutoUpdateLabel
                    ? nextDefaultLabel
                    : item.label,
            }
          }
          return { ...item, ...patch }
        }),
      },
    }))
  }

  const moveSocialLink = (index: number, direction: -1 | 1) => {
    setDraft((d) => {
      const targetIndex = index + direction
      if (targetIndex < 0 || targetIndex >= d.social.links.length) return d
      const nextLinks = [...d.social.links]
      const current = nextLinks[index]
      nextLinks[index] = nextLinks[targetIndex]
      nextLinks[targetIndex] = current
      return {
        ...d,
        social: { links: nextLinks },
      }
    })
  }

  const removeSocialLink = (id: string) => {
    setDraft((d) => ({
      ...d,
      social: {
        links: d.social.links.filter((item) => item.id !== id),
      },
    }))
  }

  const saveSection = async <K extends keyof SiteSettingsMap>(key: K) => {
    setSavingKey(key)
    try {
      await saveSiteSetting(key, draft[key])
      await refresh()
      toast.success(`Saved ${key} settings`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSavingKey(null)
    }
  }

  const saveSocialSection = async () => {
    const hasInvalidUrl = draft.social.links.some((item) => {
      const trimmedUrl = item.url.trim()
      return !trimmedUrl || !sanitizeUrl(trimmedUrl)
    })

    if (hasInvalidUrl) {
      toast.error(
        'Please enter a valid URL (https://… or mailto:…) for every social link, or remove empty rows.',
      )
      return
    }

    const cleanedLinks: SocialLinkItem[] = draft.social.links.map((item) => ({
      ...item,
      label: item.label.trim() || getSocialPlatformMeta(item.icon).label,
      url: item.url.trim(),
    }))

    setSavingKey('social')
    try {
      const nextSocial = { links: cleanedLinks }
      await saveSiteSetting('social', nextSocial)
      setDraft((d) => ({ ...d, social: nextSocial }))
      await refresh()
      toast.success('Saved social settings')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSavingKey(null)
    }
  }

  return (
    <>
      <SeoHead title="Site Settings — PlayLab Vibe Admin" noindex />

      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Site Settings</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Manage brand metadata, logos, homepage copy, social links, SEO defaults, and footer content.
          </p>
        </div>

        <Tabs defaultValue="general">
          <TabsList className="flex-wrap h-auto">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="branding">Logos</TabsTrigger>
            <TabsTrigger value="homepage">Homepage</TabsTrigger>
            <TabsTrigger value="social">Social</TabsTrigger>
            <TabsTrigger value="seo">SEO</TabsTrigger>
            <TabsTrigger value="footer">Footer</TabsTrigger>
          </TabsList>

          {/* General */}
          <TabsContent value="general">
            <div className="space-y-4 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Website Name</Label>
                  <Input
                    value={draft.general.siteName}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, general: { ...d.general, siteName: e.target.value } }))
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Contact Email</Label>
                  <Input
                    type="email"
                    value={draft.general.contactEmail}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        general: { ...d.general, contactEmail: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Location</Label>
                  <Input
                    value={draft.general.location}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, general: { ...d.general, location: e.target.value } }))
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Availability Badge Text</Label>
                  <Input
                    value={draft.general.availabilityText}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        general: { ...d.general, availabilityText: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Website Description</Label>
                <Textarea
                  rows={3}
                  value={draft.general.description}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      general: { ...d.general, description: e.target.value },
                    }))
                  }
                />
              </div>
              <Button disabled={savingKey === 'general'} onClick={() => saveSection('general')}>
                <Save className="h-4 w-4" />
                Save General
              </Button>
            </div>
          </TabsContent>

          {/* Logos */}
          <TabsContent value="branding">
            <div className="grid gap-6 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6 md:grid-cols-2">
              <div className="space-y-3">
                <Label>Light-Mode Logo</Label>
                <ImageUploader
                  bucket="site-assets"
                  folder="logos"
                  value={draft.branding.lightLogoUrl}
                  onChange={(url) =>
                    setDraft((d) => ({
                      ...d,
                      branding: { ...d.branding, lightLogoUrl: url || '/logos/playlab-vibe-light-bg.png' },
                    }))
                  }
                />
              </div>
              <div className="space-y-3">
                <Label>Dark-Mode Logo</Label>
                <ImageUploader
                  bucket="site-assets"
                  folder="logos"
                  value={draft.branding.darkLogoUrl}
                  onChange={(url) =>
                    setDraft((d) => ({
                      ...d,
                      branding: { ...d.branding, darkLogoUrl: url || '/logos/playlab-vibe-dark-bg.png' },
                    }))
                  }
                />
              </div>
              <div className="md:col-span-2">
                <Button disabled={savingKey === 'branding'} onClick={() => saveSection('branding')}>
                  <Save className="h-4 w-4" />
                  Save Logo Settings
                </Button>
              </div>
            </div>
          </TabsContent>

          {/* Homepage */}
          <TabsContent value="homepage">
            <div className="space-y-4 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Hero Badge</Label>
                  <Input
                    value={draft.homepage.heroBadge}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        homepage: { ...d.homepage, heroBadge: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Hero Highlight Word</Label>
                  <Input
                    value={draft.homepage.heroHighlight}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        homepage: { ...d.homepage, heroHighlight: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Hero Headline</Label>
                <Input
                  value={draft.homepage.heroTitle}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      homepage: { ...d.homepage, heroTitle: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Hero Subtitle</Label>
                <Textarea
                  rows={3}
                  value={draft.homepage.heroSubtitle}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      homepage: { ...d.homepage, heroSubtitle: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>About Section Title</Label>
                <Input
                  value={draft.homepage.aboutTitle}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      homepage: { ...d.homepage, aboutTitle: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>About Section Body</Label>
                <Textarea
                  rows={3}
                  value={draft.homepage.aboutBody}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      homepage: { ...d.homepage, aboutBody: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>CTA Headline</Label>
                  <Input
                    value={draft.homepage.ctaTitle}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        homepage: { ...d.homepage, ctaTitle: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>CTA Button Label</Label>
                  <Input
                    value={draft.homepage.ctaButtonLabel}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        homepage: { ...d.homepage, ctaButtonLabel: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>
              <Button disabled={savingKey === 'homepage'} onClick={() => saveSection('homepage')}>
                <Save className="h-4 w-4" />
                Save Homepage Copy
              </Button>
            </div>
          </TabsContent>

          {/* Social */}
          <TabsContent value="social">
            <div className="space-y-5 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-base font-semibold text-[var(--text-primary)]">
                    Social Links
                  </h2>
                  <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
                    Add, customize, reorder, or remove social links shown in the website footer.
                  </p>
                </div>
                <Button type="button" variant="outline" onClick={addSocialLink}>
                  <Plus className="h-4 w-4" />
                  Add Social Link
                </Button>
              </div>

              {draft.social.links.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[var(--border-primary)] bg-[var(--bg-secondary)]/30 px-6 py-10 text-center">
                  <p className="text-sm text-[var(--text-secondary)]">
                    No social links configured yet. Add one to display it in the footer.
                  </p>
                  <Button type="button" variant="outline" size="sm" onClick={addSocialLink}>
                    <Plus className="h-4 w-4" />
                    Add Social Link
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {draft.social.links.map((item, idx) => {
                    const meta = getSocialPlatformMeta(item.icon)
                    const trimmedUrl = item.url.trim()
                    const isUrlInvalid = Boolean(trimmedUrl) && !sanitizeUrl(trimmedUrl)

                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-secondary)]/40 p-4"
                      >
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                          <div className="flex items-center gap-3 lg:pt-6">
                            <div
                              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border-primary)] bg-[var(--bg-card)] text-[var(--text-primary)]"
                              aria-hidden="true"
                            >
                              <SocialIcon icon={item.icon} />
                            </div>
                          </div>

                          <div className="grid flex-1 gap-3 sm:grid-cols-12">
                            <div className="space-y-1.5 sm:col-span-4 lg:col-span-3">
                              <Label htmlFor={`social-icon-${item.id}`}>Platform / Icon</Label>
                              <Select
                                value={item.icon}
                                onValueChange={(value) =>
                                  updateSocialLink(item.id, {
                                    icon: value as SocialPlatformIcon,
                                  })
                                }
                              >
                                <SelectTrigger id={`social-icon-${item.id}`}>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {SOCIAL_PLATFORMS.map((platform) => (
                                    <SelectItem key={platform.id} value={platform.id}>
                                      <span className="inline-flex items-center gap-2">
                                        <SocialIcon icon={platform.id} size={14} />
                                        <span>{platform.label}</span>
                                      </span>
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>

                            <div className="space-y-1.5 sm:col-span-8 lg:col-span-3">
                              <Label htmlFor={`social-label-${item.id}`}>Label</Label>
                              <Input
                                id={`social-label-${item.id}`}
                                aria-label={`Label for social link ${idx + 1}`}
                                value={item.label}
                                onChange={(e) =>
                                  updateSocialLink(item.id, { label: e.target.value })
                                }
                                placeholder={meta.label}
                              />
                            </div>

                            <div className="space-y-1.5 sm:col-span-12 lg:col-span-6">
                              <Label htmlFor={`social-url-${item.id}`}>URL</Label>
                              <Input
                                id={`social-url-${item.id}`}
                                type="url"
                                aria-label={`URL for social link ${idx + 1}`}
                                value={item.url}
                                onChange={(e) =>
                                  updateSocialLink(item.id, { url: e.target.value })
                                }
                                placeholder={meta.placeholder}
                              />
                              {isUrlInvalid && (
                                <p className="text-xs text-red-500">
                                  Enter a valid URL starting with https://, http://, or mailto:.
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center justify-end gap-1 lg:pt-6">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              disabled={idx === 0}
                              onClick={() => moveSocialLink(idx, -1)}
                              aria-label="Move social link up"
                            >
                              <ArrowUp className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              disabled={idx === draft.social.links.length - 1}
                              onClick={() => moveSocialLink(idx, 1)}
                              aria-label="Move social link down"
                            >
                              <ArrowDown className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeSocialLink(item.id)}
                              aria-label={`Delete ${item.label || 'social link'}`}
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button disabled={savingKey === 'social'} onClick={saveSocialSection}>
                  <Save className="h-4 w-4" />
                  Save Social Links
                </Button>
                {hasUnsavedSocialChanges && (
                  <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
                    Unsaved changes
                  </span>
                )}
              </div>
            </div>
          </TabsContent>

          {/* SEO */}
          <TabsContent value="seo">
            <div className="space-y-4 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6">
              <div className="space-y-1.5">
                <Label>Default Meta Title</Label>
                <Input
                  value={draft.seo.defaultTitle}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, seo: { ...d.seo, defaultTitle: e.target.value } }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Default Meta Description</Label>
                <Textarea
                  rows={3}
                  value={draft.seo.defaultDescription}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      seo: { ...d.seo, defaultDescription: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Open Graph Image URL</Label>
                <Input
                  value={draft.seo.ogImage}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, seo: { ...d.seo, ogImage: e.target.value } }))
                  }
                />
              </div>
              <Button disabled={savingKey === 'seo'} onClick={() => saveSection('seo')}>
                <Save className="h-4 w-4" />
                Save SEO Defaults
              </Button>
            </div>
          </TabsContent>

          {/* Footer */}
          <TabsContent value="footer">
            <div className="space-y-4 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6">
              <div className="space-y-1.5">
                <Label>Footer Description</Label>
                <Textarea
                  rows={3}
                  value={draft.footer.description}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      footer: { ...d.footer, description: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Copyright Line</Label>
                <Input
                  value={draft.footer.copyrightText}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      footer: { ...d.footer, copyrightText: e.target.value },
                    }))
                  }
                />
              </div>
              <Button disabled={savingKey === 'footer'} onClick={() => saveSection('footer')}>
                <Save className="h-4 w-4" />
                Save Footer Settings
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </>
  )
}
