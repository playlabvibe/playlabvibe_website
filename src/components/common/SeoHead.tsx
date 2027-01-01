import { useEffect } from 'react'

export interface SeoHeadProps {
  title: string
  description?: string
  canonicalPath?: string
  ogImage?: string
  ogType?: 'website' | 'article'
  noindex?: boolean
  jsonLd?: Record<string, unknown> | null
}

function setMetaTag(selector: string, attribute: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(selector) as HTMLMetaElement | null
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attribute, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

export function SeoHead({
  title,
  description = 'PlayLab Vibe is a creative technology startup building innovative software, digital products, and experiences that solve real-world problems.',
  canonicalPath,
  ogImage = '/logos/playlab-vibe-dark-bg.png',
  ogType = 'website',
  noindex = false,
  jsonLd = null,
}: SeoHeadProps) {
  useEffect(() => {
    document.title = title

    const siteUrl =
      ((import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, '')) ||
      window.location.origin
    const canonicalUrl = canonicalPath
      ? `${siteUrl}${canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`}`
      : `${siteUrl}${window.location.pathname}`
    const fullOgImage = ogImage.startsWith('http') ? ogImage : `${siteUrl}${ogImage}`

    setMetaTag('meta[name="description"]', 'name', 'description', description)
    setMetaTag('meta[name="robots"]', 'name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow')
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', title)
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', description)
    setMetaTag('meta[property="og:type"]', 'property', 'og:type', ogType)
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl)
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', fullOgImage)
    setMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image')
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title)
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description)
    setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', fullOgImage)

    let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.setAttribute('rel', 'canonical')
      document.head.appendChild(canonical)
    }
    canonical.setAttribute('href', canonicalUrl)

    const ldId = 'playlab-json-ld'
    const existingLd = document.getElementById(ldId)
    if (existingLd) existingLd.remove()

    if (jsonLd) {
      const script = document.createElement('script')
      script.id = ldId
      script.type = 'application/ld+json'
      script.textContent = JSON.stringify(jsonLd)
      document.head.appendChild(script)
    }

    return () => {
      const ld = document.getElementById(ldId)
      if (ld) ld.remove()
    }
  }, [title, description, canonicalPath, ogImage, ogType, noindex, jsonLd])

  return null
}
