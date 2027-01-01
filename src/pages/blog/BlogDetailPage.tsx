import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Calendar, Check, Clock, Copy, Share2, User } from 'lucide-react'
import { toast } from 'sonner'
import { SeoHead } from '@/components/common/SeoHead'
import { EmptyState, ErrorState, PageLoader, SupabaseSetupNotice } from '@/components/common/StateViews'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArticleContent, extractTocFromTiptap } from '@/features/blog/ArticleContent'
import { BlogCard } from '@/features/blog/BlogCard'
import { isSupabaseConfigured } from '@/lib/supabase'
import { getBlogPostBySlug, getRelatedBlogPosts } from '@/services/blog.service'
import {
  calculateReadingTime,
  cn,
  extractTextFromTiptap,
  formatDate,
  sanitizeUrl,
} from '@/lib/utils'
import type { BlogPost } from '@/types/database'

export function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const [post, setPost] = useState<BlogPost | null>(null)
  const [related, setRelated] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [error, setError] = useState<string | null>(null)
  const [activeId, setActiveId] = useState<string>('')
  const [copiedLink, setCopiedLink] = useState(false)

  useEffect(() => {
    if (!slug || !isSupabaseConfigured) {
      setLoading(false)
      return
    }
    let mounted = true
    setLoading(true)
    setError(null)
    getBlogPostBySlug(slug)
      .then(async (found) => {
        if (!mounted) return
        setPost(found)
        if (found) {
          const rel = await getRelatedBlogPosts(found, 3)
          if (mounted) setRelated(rel)
        }
      })
      .catch((err) => {
        if (mounted) setError(err instanceof Error ? err.message : 'Unable to load article.')
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [slug])

  const toc = useMemo(() => extractTocFromTiptap(post?.content), [post?.content])

  useEffect(() => {
    if (toc.length === 0) return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting)
        if (visible?.target.id) setActiveId(visible.target.id)
      },
      { rootMargin: '-96px 0px -65% 0px', threshold: 0.1 },
    )
    toc.forEach((h) => {
      const el = document.getElementById(h.id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [toc])

  if (!isSupabaseConfigured) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-20 sm:px-6">
        <SupabaseSetupNotice />
      </div>
    )
  }

  if (loading) return <PageLoader />

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-20 sm:px-6">
        <ErrorState message={error} />
      </div>
    )
  }

  if (!post) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-20 sm:px-6">
        <EmptyState
          title="Article not found"
          description="This article may have been unpublished or moved."
          action={
            <Button asChild variant="outline" size="sm">
              <Link to="/blog">Back to Blog</Link>
            </Button>
          }
        />
      </div>
    )
  }

  const cover = sanitizeUrl(post.cover_image)
  const readingTime = calculateReadingTime(
    post.markdown_content || extractTextFromTiptap(post.content) || post.excerpt,
  )
  const shareUrl = window.location.href

  const copyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopiedLink(true)
      toast.success('Article link copied')
      setTimeout(() => setCopiedLink(false), 1800)
    } catch {
      toast.error('Could not copy link')
    }
  }

  return (
    <>
      <SeoHead
        title={post.seo_title || `${post.title} — PlayLab Vibe`}
        description={post.seo_description || post.excerpt}
        canonicalPath={`/blog/${post.slug}`}
        ogImage={cover ?? undefined}
        ogType="article"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: post.title,
          description: post.excerpt,
          datePublished: post.published_at || post.created_at,
          dateModified: post.updated_at,
          author: {
            '@type': 'Person',
            name: post.author?.full_name || 'PlayLab Vibe Team',
          },
          publisher: {
            '@type': 'Organization',
            name: 'PlayLab Vibe',
          },
        }}
      />

      <article className="mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-16 lg:px-8">
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Blog
        </Link>

        {/* Header */}
        <header className="mt-8 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            {post.category && <Badge variant="accent">{post.category.name}</Badge>}
            {post.featured && <Badge variant="default">Featured</Badge>}
          </div>

          <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-[var(--text-primary)] sm:text-5xl">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="mt-4 text-lg leading-relaxed text-[var(--text-secondary)]">
              {post.excerpt}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-5 border-y border-[var(--border-primary)] py-4 text-xs text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text-primary)]">
              <User className="h-3.5 w-3.5 text-[var(--color-primary)]" />
              {post.author?.full_name || 'PlayLab Vibe Team'}
            </span>
            {post.published_at && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                {formatDate(post.published_at)}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              {readingTime} min read
            </span>
          </div>
        </header>

        {/* Cover */}
        {cover && (
          <div className="mt-9 overflow-hidden rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-secondary)]">
            <img
              src={cover}
              alt={post.title}
              className="aspect-[21/9] w-full object-cover"
            />
          </div>
        )}

        {/* Body + Sticky ToC */}
        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          <div className={toc.length > 0 ? 'lg:col-span-8 min-w-0' : 'lg:col-span-9 min-w-0'}>
            <ArticleContent content={post.content} markdown={post.markdown_content} />

            {/* Tags */}
            {post.tags && post.tags.length > 0 && (
              <div className="mt-12 flex flex-wrap items-center gap-2 border-t border-[var(--border-primary)] pt-6">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-[var(--border-primary)] bg-[var(--bg-secondary)] px-2.5 py-1 font-mono text-xs text-[var(--text-secondary)]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Social Sharing */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-secondary)]/60 p-5">
              <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
                <Share2 className="h-4 w-4 text-[var(--color-primary)]" />
                Share this article
              </div>
              <div className="flex flex-wrap gap-2">
                <Button asChild variant="outline" size="sm">
                  <a
                    href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(shareUrl)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Share on X
                  </a>
                </Button>
                <Button asChild variant="outline" size="sm">
                  <a
                    href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    LinkedIn
                  </a>
                </Button>
                <Button variant="outline" size="sm" onClick={copyShareUrl}>
                  {copiedLink ? <Check className="h-3.5 w-3.5 text-[var(--color-primary)]" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedLink ? 'Copied' : 'Copy link'}
                </Button>
              </div>
            </div>
          </div>

          {toc.length > 0 && (
            <aside className="hidden lg:block lg:col-span-4">
              <div className="sticky top-28 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-5">
                <p className="font-mono text-xs font-medium uppercase tracking-widest text-[var(--text-muted)]">
                  On this page
                </p>
                <nav className="mt-4 flex flex-col gap-2">
                  {toc.map((heading) => (
                    <a
                      key={heading.id}
                      href={`#${heading.id}`}
                      className={cn(
                        'border-l-2 py-0.5 text-xs leading-snug transition-colors',
                        heading.level === 3 ? 'pl-5' : 'pl-3',
                        activeId === heading.id
                          ? 'border-[var(--color-primary)] font-medium text-[var(--text-primary)]'
                          : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                      )}
                    >
                      {heading.text}
                    </a>
                  ))}
                </nav>
              </div>
            </aside>
          )}
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-20 border-t border-[var(--border-primary)] pt-14">
            <h2 className="text-2xl font-bold text-[var(--text-primary)]">Related Articles</h2>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {related.map((item) => (
                <BlogCard key={item.id} post={item} />
              ))}
            </div>
          </section>
        )}
      </article>
    </>
  )
}
