import { useState } from 'react'
import { Save } from 'lucide-react'
import { toast } from 'sonner'
import { SeoHead } from '@/components/common/SeoHead'
import { ImageUploader } from '@/components/common/ImageUploader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useSiteSettings } from '@/contexts/SiteSettingsContext'
import { saveSiteSetting } from '@/services/settings.service'
import type { SiteSettingsMap } from '@/types/database'

export function AdminSettingsPage() {
  const { settings, refresh } = useSiteSettings()
  const [draft, setDraft] = useState<SiteSettingsMap>(settings)
  const [savingKey, setSavingKey] = useState<keyof SiteSettingsMap | null>(null)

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
            <div className="space-y-4 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6">
              {(['github', 'x', 'linkedin', 'instagram', 'youtube'] as const).map((platform) => (
                <div key={platform} className="space-y-1.5">
                  <Label className="capitalize">{platform} URL</Label>
                  <Input
                    type="url"
                    value={draft.social[platform]}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        social: { ...d.social, [platform]: e.target.value },
                      }))
                    }
                    placeholder={`https://${platform}.com/playlabvibe`}
                  />
                </div>
              ))}
              <Button disabled={savingKey === 'social'} onClick={() => saveSection('social')}>
                <Save className="h-4 w-4" />
                Save Social Links
              </Button>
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
