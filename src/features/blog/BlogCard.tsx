import { Link } from 'react-router-dom'
import { ArrowUpRight, Calendar, Clock, FileText } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import {
  calculateReadingTime,
  cn,
  extractTextFromTiptap,
  formatDate,
  sanitizeUrl,
} from '@/lib/utils'
import type { BlogPost } from '@/types/database'

export function BlogCard({ post, featured = false }: { post: BlogPost; featured?: boolean }) {
  const cover = sanitizeUrl(post.cover_image)
  const readingTime = calculateReadingTime(
    post.markdown_content || extractTextFromTiptap(post.content) || post.excerpt,
  )

  return (
    <Link
      to={`/blog/${post.slug}`}
      className={cn(
        'group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] transition-all duration-200 hover:-translate-y-1 hover:border-[var(--color-primary)]/50 hover:shadow-[0_12px_36px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_12px_36px_rgba(0,0,0,0.5)]',
        featured && 'lg:grid lg:grid-cols-12',
      )}
    >
      <div
        className={cn(
          'relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--border-primary)] bg-[var(--bg-secondary)]',
          featured && 'lg:col-span-6 lg:aspect-auto lg:min-h-[280px] lg:border-b-0 lg:border-r',
        )}
      >
        {cover ? (
          <img
            src={cover}
            alt={post.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="dot-pattern flex h-full w-full items-center justify-center p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-primary)] bg-[var(--bg-card)] text-[var(--color-primary)] shadow-sm">
              <FileText className="h-5 w-5" />
            </div>
          </div>
        )}
      </div>

      <div className={cn('flex flex-1 flex-col p-6', featured && 'lg:col-span-6 lg:p-8 lg:justify-center')}>
        <div className="flex flex-wrap items-center gap-2">
          {post.category && <Badge variant="accent">{post.category.name}</Badge>}
          {post.featured && !featured && <Badge variant="default">Featured</Badge>}
        </div>

        <h3
          className={cn(
            'mt-3 font-semibold leading-snug text-[var(--text-primary)] group-hover:text-[var(--color-primary-hover)] dark:group-hover:text-[var(--color-primary)] transition-colors',
            featured ? 'text-2xl sm:text-[1.7rem]' : 'text-lg',
          )}
        >
          {post.title}
        </h3>

        <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          {post.excerpt}
        </p>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5 text-xs text-[var(--text-muted)]">
          <div className="flex flex-wrap items-center gap-3">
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
          <span className="inline-flex items-center gap-1 font-medium text-[var(--text-primary)] group-hover:text-[var(--color-primary-hover)] dark:group-hover:text-[var(--color-primary)]">
            Read
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  )
}
