import type { SiteSettingsMap } from '@/types/database'

export const THEME_STORAGE_KEY = 'playlab-vibe-theme'
export const CONTACT_COOLDOWN_KEY = 'playlab-vibe-contact-last-submit'
export const CONTACT_COOLDOWN_MS = 30_000

export const LIGHT_LOGO_PATH = '/logos/playlab-vibe-light-bg.png'
export const DARK_LOGO_PATH = '/logos/playlab-vibe-dark-bg.png'

export const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Projects', to: '/projects' },
  { label: 'Services', to: '/services' },
  { label: 'About', to: '/about' },
  { label: 'Blog', to: '/blog' },
  { label: 'Contact', to: '/contact' },
] as const

export const DEFAULT_SITE_SETTINGS: SiteSettingsMap = {
  general: {
    siteName: 'PlayLab Vibe',
    tagline: 'Creative Software & Digital Product Studio',
    description:
      'PlayLab Vibe is a creative technology startup building innovative software, digital products, and experiences that solve real-world problems.',
    contactEmail: 'hello@playlabvibe.com',
    location: 'Remote-first · Global',
    availabilityText: 'Open for select projects',
  },
  branding: {
    lightLogoUrl: LIGHT_LOGO_PATH,
    darkLogoUrl: DARK_LOGO_PATH,
  },
  social: {
    links: [
      { id: 'github', label: 'GitHub', url: 'https://github.com', icon: 'github' },
      { id: 'x', label: 'X', url: 'https://x.com', icon: 'x' },
      { id: 'linkedin', label: 'LinkedIn', url: 'https://linkedin.com', icon: 'linkedin' },
    ],
  },
  seo: {
    defaultTitle: 'PlayLab Vibe — Building Digital Ideas Into Reality',
    defaultDescription:
      'PlayLab Vibe is a creative technology startup building innovative software, digital products, and experiences that solve real-world problems.',
    ogImage: '/logos/playlab-vibe-dark-bg.png',
    twitterHandle: '@playlabvibe',
  },
  homepage: {
    heroBadge: 'Creative Technology Studio',
    heroTitle: 'Building Digital Ideas Into Reality.',
    heroHighlight: 'Reality.',
    heroSubtitle:
      'PlayLab Vibe is a creative technology startup building innovative software, digital products, and experiences that solve real-world problems.',
    primaryCtaLabel: 'Explore Our Projects',
    secondaryCtaLabel: "Let's Work Together",
    aboutTitle: 'Engineering clarity with creative momentum.',
    aboutBody:
      'We operate at the intersection of thoughtful product design and resilient software engineering. Every project begins with understanding the real problem, stripping away unnecessary complexity, and shipping durable systems that scale cleanly.',
    ctaTitle: "Have an Idea? Let's Build Something Great.",
    ctaSubtitle:
      'Tell us about the product, platform, or experiment you want to ship. We reply directly with practical next steps.',
    ctaButtonLabel: 'Start a Conversation',
  },
  footer: {
    description:
      'A technology startup and creative software studio crafting modern web apps, AI workflows, and scalable digital products.',
    copyrightText: `© ${new Date().getFullYear()} PlayLab Vibe. All rights reserved.`,
  },
}

export const PROJECT_TYPE_OPTIONS = [
  'Web Application',
  'Mobile Application',
  'AI & Automation',
  'Backend & API System',
  'Custom Software Solution',
  'Technical Advisory',
  'Other',
] as const

export const BUDGET_RANGE_OPTIONS = [
  'Exploring / Not sure yet',
  'Under $5,000',
  '$5,000 – $15,000',
  '$15,000 – $35,000',
  '$35,000 – $75,000',
  '$75,000+',
] as const

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
] as const

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB

export const STORAGE_BUCKETS = {
  projects: 'project-images',
  blog: 'blog-images',
  site: 'site-assets',
} as const
