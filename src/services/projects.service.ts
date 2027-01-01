import { requireSupabase } from '@/lib/supabase'
import type { ContentStatus, Project, ProjectContent, ProjectGalleryItem } from '@/types/database'

export interface ProjectInput {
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
}

export interface ProjectFilters {
  category?: string
  search?: string
  featured?: boolean
  status?: ContentStatus | 'all'
  limit?: number
}

export async function getPublishedProjects(filters: ProjectFilters = {}): Promise<Project[]> {
  const client = requireSupabase()
  let query = client
    .from('projects')
    .select('*')
    .eq('status', 'published')
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false })

  if (filters.featured) {
    query = query.eq('featured', true)
  }
  if (filters.category && filters.category !== 'All') {
    query = query.eq('category', filters.category)
  }
  if (filters.search?.trim()) {
    const q = filters.search.trim().replace(/,/g, ' ')
    query = query.or(`title.ilike.%${q}%,description.ilike.%${q}%,category.ilike.%${q}%`)
  }
  if (filters.limit) {
    query = query.limit(filters.limit)
  }

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return (data ?? []) as Project[]
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle()

  if (error) throw new Error(error.message)
  return data as Project | null
}

export async function getAdminProjects(filters: ProjectFilters = {}): Promise<Project[]> {
  const client = requireSupabase()
  let query = client
    .from('projects')
    .select('*')
    .order('display_order', { ascending: true })
    .order('updated_at', { ascending: false })

  if (filters.status && filters.status !== 'all') {
    query = query.eq('status', filters.status)
  }
  if (filters.search?.trim()) {
    const q = filters.search.trim().replace(/,/g, ' ')
    query = query.or(`title.ilike.%${q}%,slug.ilike.%${q}%,category.ilike.%${q}%`)
  }

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return (data ?? []) as Project[]
}

export async function getAdminProjectById(id: string): Promise<Project | null> {
  const client = requireSupabase()
  const { data, error } = await client.from('projects').select('*').eq('id', id).maybeSingle()
  if (error) throw new Error(error.message)
  return data as Project | null
}

export async function createProject(input: ProjectInput): Promise<Project> {
  const client = requireSupabase()
  const { data, error } = await client.from('projects').insert(input).select('*').single()
  if (error) throw new Error(error.message)
  return data as Project
}

export async function updateProject(id: string, input: Partial<ProjectInput>): Promise<Project> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('projects')
    .update(input)
    .eq('id', id)
    .select('*')
    .single()
  if (error) throw new Error(error.message)
  return data as Project
}

export async function deleteProject(id: string): Promise<void> {
  const client = requireSupabase()
  const { error } = await client.from('projects').delete().eq('id', id)
  if (error) throw new Error(error.message)
}
