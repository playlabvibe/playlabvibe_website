import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react'
import { SeoHead } from '@/components/common/SeoHead'
import { EmptyState, ErrorState, LoadingGrid, SupabaseSetupNotice } from '@/components/common/StateViews'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { BlogCard } from '@/features/blog/BlogCard'
import { Reveal } from '@/components/animations/Reveal'
import { isSupabaseConfigured } from '@/lib/supabase'
import { getBlogCategories, getPublishedBlogPosts } from '@/services/blog.service'
import { cn } from '@/lib/utils'
import type { BlogCategory, BlogPost } from '@/types/database'

const PAGE_SIZE = 9

export function BlogPage() {
  const [categories, setCategories] = useState<BlogCategory[]>([])
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [totalPages, setTotalPages] = useState(1)
  const [page, setPage] = useState(1)
  const [categorySlug, setCategorySlug] = useState('all')
  const [activeTag, setActiveTag] = useState<string | null>(null)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput)
      setPage(1)
    }, 280)
    return () => clearTimeout(t)
  }, [searchInput])

  useEffect(() => {
    if (!isSupabaseConfigured) return
    getBlogCategories()
      .then(setCategories)
      .catch(() => {})
  }, [])

  const loadPosts = async () => {
    if (!isSupabaseConfigured) return
    setLoading(true)
    setError(null)
    try {
      const res = await getPublishedBlogPosts({
        search,
        categorySlug,
        tag: activeTag ?? undefined,
        page,
        pageSize: PAGE_SIZE,
      })
      setPosts(res.items)
      setTotalPages(res.totalPages)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load articles.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPosts()
  }, [search, categorySlug, activeTag, page])

  const allTags = Array.from(new Set(posts.flatMap((p) => p.tags ?? []))).slice(0, 12)
  const showFeaturedBanner =
    page === 1 && !search && categorySlug === 'all' && !activeTag && posts[0]?.featured
  const featuredPost = showFeaturedBanner ? posts[0] : null
  const gridPosts = featuredPost ? posts.slice(1) : posts

  return (
    <>
      <SeoHead
        title="Blog — PlayLab Vibe"
        description="Technical articles, architecture notes, design essays, and product updates from PlayLab Vibe."
        canonicalPath="/blog"
      />

      <section className="relative overflow-hidden border-b border-[var(--border-primary)]">
        <div aria-hidden="true" className="dot-pattern pointer-events-none absolute inset-0 opacity-70" />
        <div className="relative z-10 mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8">
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-[#009968] dark:text-[var(--color-primary)]">
            Journal
          </p>
          <h1 className="mt-2.5 text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
            Notes &amp; Technical Articles
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)]">
            Engineering guides, product experiments, and lessons learned while building modern software.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Search & Category filters */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setCategorySlug('all')
                setPage(1)
              }}
              className={cn(
                'cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                categorySlug === 'all'
                  ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-black'
                  : 'border-[var(--border-primary)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
              )}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setCategorySlug(cat.slug)
                  setPage(1)
                }}
                className={cn(
                  'cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                  categorySlug === cat.slug
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-black'
                    : 'border-[var(--border-primary)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search articles…"
              aria-label="Search blog articles"
              className="pl-9"
            />
          </div>
        </div>

        {/* Tags strip */}
        {(allTags.length > 0 || activeTag) && (
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            {activeTag && (
              <button
                type="button"
                onClick={() => {
                  setActiveTag(null)
                  setPage(1)
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[var(--color-primary)] bg-[var(--color-primary)]/15 px-2.5 py-1 font-mono text-[11px] font-medium text-[#007a55] dark:text-[var(--color-primary)]"
              >
                #{activeTag}
                <X className="h-3 w-3" />
              </button>
            )}
            {allTags
              .filter((t) => t !== activeTag)
              .map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setActiveTag(tag)
                    setPage(1)
                  }}
                  className="cursor-pointer rounded-md border border-[var(--border-primary)] bg-[var(--bg-secondary)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-secondary)] hover:text-[var(--text-primary)]"
                >
                  #{tag}
                </button>
              ))}
          </div>
        )}

        <div className="mt-10 space-y-8">
          {!isSupabaseConfigured ? (
            <SupabaseSetupNotice />
          ) : loading ? (
            <LoadingGrid count={6} />
          ) : error ? (
            <ErrorState message={error} onRetry={loadPosts} />
          ) : posts.length === 0 ? (
            <EmptyState
              title="No articles found"
              description="Try another keyword, category, or publish your first post in the admin dashboard."
              action={
                (categorySlug !== 'all' || searchInput || activeTag) && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setCategorySlug('all')
                      setSearchInput('')
                      setSearch('')
                      setActiveTag(null)
                      setPage(1)
                    }}
                  >
                    Clear filters
                  </Button>
                )
              }
            />
          ) : (
            <>
              {featuredPost && (
                <Reveal>
                  <BlogCard post={featuredPost} featured />
                </Reveal>
              )}

              {gridPosts.length > 0 && (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {gridPosts.map((post, idx) => (
                    <Reveal key={post.id} delay={Math.min(idx * 0.04, 0.24)}>
                      <BlogCard post={post} />
                    </Reveal>
                  ))}
                </div>
              )}

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 pt-6">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    Page {page} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  )
}
