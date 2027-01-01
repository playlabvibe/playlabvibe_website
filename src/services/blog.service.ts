import { requireSupabase } from '@/lib/supabase'
import type {
  BlogCategory,
  BlogPost,
  ContentStatus,
  PaginatedResult,
  TiptapJSONContent,
} from '@/types/database'

export interface BlogPostInput {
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
}

export interface BlogQueryOptions {
  search?: string
  categorySlug?: string
  tag?: string
  featured?: boolean
  status?: ContentStatus | 'all'
  page?: number
  pageSize?: number
}

const BLOG_SELECT = `
  *,
  category:blog_categories(id, name, slug, description),
  author:profiles(id, full_name)
`

export async function getBlogCategories(): Promise<BlogCategory[]> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('blog_categories')
    .select('*')
    .order('name', { ascending: true })
  if (error) throw new Error(error.message)
  return (data ?? []) as BlogCategory[]
}

export async function createBlogCategory(input: Omit<BlogCategory, 'id'>): Promise<BlogCategory> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('blog_categories')
    .insert(input)
    .select('*')
    .single()
  if (error) throw new Error(error.message)
  return data as BlogCategory
}

export async function updateBlogCategory(
  id: string,
  input: Partial<Omit<BlogCategory, 'id'>>,
): Promise<BlogCategory> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('blog_categories')
    .update(input)
    .eq('id', id)
    .select('*')
    .single()
  if (error) throw new Error(error.message)
  return data as BlogCategory
}

export async function deleteBlogCategory(id: string): Promise<void> {
  const client = requireSupabase()
  const { error } = await client.from('blog_categories').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function getPublishedBlogPosts(
  options: BlogQueryOptions = {},
): Promise<PaginatedResult<BlogPost>> {
  const client = requireSupabase()
  const page = Math.max(1, options.page ?? 1)
  const pageSize = Math.max(1, options.pageSize ?? 9)
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  let categoryId: string | undefined
  if (options.categorySlug && options.categorySlug !== 'all') {
    const { data: cat } = await client
      .from('blog_categories')
      .select('id')
      .eq('slug', options.categorySlug)
      .maybeSingle()
    if (!cat) {
      return { items: [], total: 0, page, pageSize, totalPages: 1 }
    }
    categoryId = cat.id as string
  }

  let query = client
    .from('blog_posts')
    .select(BLOG_SELECT, { count: 'exact' })
    .eq('status', 'published')
    .order('featured', { ascending: false })
    .order('published_at', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })
    .range(from, to)

  if (categoryId) {
    query = query.eq('category_id', categoryId)
  }
  if (options.tag) {
    query = query.contains('tags', [options.tag])
  }
  if (options.featured) {
    query = query.eq('featured', true)
  }
  if (options.search?.trim()) {
    const q = options.search.trim().replace(/,/g, ' ')
    query = query.or(`title.ilike.%${q}%,excerpt.ilike.%${q}%`)
  }

  const { data, error, count } = await query
  if (error) throw new Error(error.message)
  const total = count ?? 0
  return {
    items: (data ?? []) as BlogPost[],
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  }
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('blog_posts')
    .select(BLOG_SELECT)
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle()

  if (error) throw new Error(error.message)
  return data as BlogPost | null
}

export async function getRelatedBlogPosts(post: BlogPost, limit = 3): Promise<BlogPost[]> {
  const client = requireSupabase()
  let query = client
    .from('blog_posts')
    .select(BLOG_SELECT)
    .eq('status', 'published')
    .neq('id', post.id)
    .order('published_at', { ascending: false, nullsFirst: false })
    .limit(limit)

  if (post.category_id) {
    query = query.eq('category_id', post.category_id)
  }

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return (data ?? []) as BlogPost[]
}

export async function getAdminBlogPosts(options: BlogQueryOptions = {}): Promise<BlogPost[]> {
  const client = requireSupabase()
  let query = client
    .from('blog_posts')
    .select(BLOG_SELECT)
    .order('updated_at', { ascending: false })

  if (options.status && options.status !== 'all') {
    query = query.eq('status', options.status)
  }
  if (options.search?.trim()) {
    const q = options.search.trim().replace(/,/g, ' ')
    query = query.or(`title.ilike.%${q}%,slug.ilike.%${q}%`)
  }

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return (data ?? []) as BlogPost[]
}

export async function getAdminBlogPostById(id: string): Promise<BlogPost | null> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('blog_posts')
    .select(BLOG_SELECT)
    .eq('id', id)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return data as BlogPost | null
}

export async function createBlogPost(input: BlogPostInput): Promise<BlogPost> {
  const client = requireSupabase()
  const payload = {
    ...input,
    published_at:
      input.status === 'published'
        ? input.published_at ?? new Date().toISOString()
        : input.published_at,
  }
  const { data, error } = await client
    .from('blog_posts')
    .insert(payload)
    .select(BLOG_SELECT)
    .single()
  if (error) throw new Error(error.message)
  return data as BlogPost
}

export async function updateBlogPost(
  id: string,
  input: Partial<BlogPostInput>,
): Promise<BlogPost> {
  const client = requireSupabase()
  const payload: Partial<BlogPostInput> = { ...input }
  if (payload.status === 'published' && !payload.published_at) {
    payload.published_at = new Date().toISOString()
  }
  const { data, error } = await client
    .from('blog_posts')
    .update(payload)
    .eq('id', id)
    .select(BLOG_SELECT)
    .single()
  if (error) throw new Error(error.message)
  return data as BlogPost
}

export async function deleteBlogPost(id: string): Promise<void> {
  const client = requireSupabase()
  const { error } = await client.from('blog_posts').delete().eq('id', id)
  if (error) throw new Error(error.message)
}
