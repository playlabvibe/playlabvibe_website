export type ContentStatus = 'draft' | 'published' | 'archived'
export type UserRole = 'admin' | 'editor' | 'user'

export interface Profile {
  id: string
  full_name: string | null
  role: UserRole
  created_at: string
}

export interface ProjectContent {
  overview?: string
  problem?: string
  solution?: string
  features?: string[]
  liveUrl?: string
  githubUrl?: string
  role?: string
  year?: string
}

export interface ProjectGalleryItem {
  url: string
  alt?: string
  caption?: string
}

export interface Project {
  id: string
  title: string
  slug: string
  description: string
  content: ProjectContent
  thumbnail_url: string | null
  gallery: ProjectGalleryItem[]
  technologies: string[]
  category: string
  status: ContentStatus
  featured: boolean
  display_order: number
  created_at: string
  updated_at: string
}

export interface ServiceFeatures {
  highlights?: string[]
  technologies?: string[]
  benefits?: string[]
  ctaLabel?: string
}

export interface Service {
  id: string
  title: string
  slug: string
  description: string
  features: ServiceFeatures
  icon: string
  status: ContentStatus
  display_order: number
  created_at: string
  updated_at: string
}

export interface BlogCategory {
  id: string
  name: string
  slug: string
  description: string | null
}

export type TiptapJSONContent = {
  type?: string
  attrs?: Record<string, unknown>
  content?: TiptapJSONContent[]
  marks?: Array<{ type: string; attrs?: Record<string, unknown> }>
  text?: string
}

export interface BlogPost {
  id: string
  title: string
  slug: string
  excerpt: string
  content: TiptapJSONContent
  markdown_content: string | null
  cover_image: string | null
  author_id: string | null
  category_id: string | null
  tags: string[]
  status: ContentStatus
  featured: boolean
  seo_title: string | null
  seo_description: string | null
  published_at: string | null
  created_at: string
  updated_at: string
  category?: BlogCategory | null
  author?: Pick<Profile, 'id' | 'full_name'> | null
}

export interface ContactMessage {
  id: string
  full_name: string
  email: string
  company: string | null
  project_type: string
  budget_range: string | null
  message: string
  is_read: boolean
  is_archived: boolean
  created_at: string
}

export interface GeneralSettings {
  siteName: string
  tagline: string
  description: string
  contactEmail: string
  location: string
  availabilityText: string
}

export interface BrandingSettings {
  lightLogoUrl: string
  darkLogoUrl: string
}

export type SocialPlatformIcon =
  | 'github'
  | 'x'
  | 'linkedin'
  | 'instagram'
  | 'youtube'
  | 'facebook'
  | 'tiktok'
  | 'discord'
  | 'telegram'
  | 'threads'
  | 'dribbble'
  | 'behance'
  | 'twitch'
  | 'whatsapp'
  | 'email'
  | 'globe'
  | 'link'

export interface SocialLinkItem {
  id: string
  label: string
  url: string
  icon: SocialPlatformIcon
}

export interface SocialSettings {
  links: SocialLinkItem[]
}

export interface SeoSettings {
  defaultTitle: string
  defaultDescription: string
  ogImage: string
  twitterHandle: string
}

export interface HomepageSettings {
  heroBadge: string
  heroTitle: string
  heroHighlight: string
  heroSubtitle: string
  primaryCtaLabel: string
  secondaryCtaLabel: string
  aboutTitle: string
  aboutBody: string
  ctaTitle: string
  ctaSubtitle: string
  ctaButtonLabel: string
}

export interface FooterSettings {
  description: string
  copyrightText: string
}

export interface SiteSettingsMap {
  general: GeneralSettings
  branding: BrandingSettings
  social: SocialSettings
  seo: SeoSettings
  homepage: HomepageSettings
  footer: FooterSettings
}

export interface SiteSettingRow {
  id: string
  key: keyof SiteSettingsMap
  value: Record<string, unknown>
  updated_at: string
}

export interface PaginatedResult<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface DashboardActivityItem {
  id: string
  type: 'project' | 'blog' | 'message' | 'service'
  title: string
  status: string
  timestamp: string
  href: string
}

export interface DashboardStats {
  totalProjects: number
  publishedProjects: number
  totalPosts: number
  publishedPosts: number
  totalMessages: number
  unreadMessages: number
  recentMessages: ContactMessage[]
  recentActivity: DashboardActivityItem[]
}
