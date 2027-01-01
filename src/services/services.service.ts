import { requireSupabase } from '@/lib/supabase'
import type { ContentStatus, Service, ServiceFeatures } from '@/types/database'

export interface ServiceInput {
  title: string
  slug: string
  description: string
  features: ServiceFeatures
  icon: string
  status: ContentStatus
  display_order: number
}

export async function getPublishedServices(): Promise<Service[]> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('services')
    .select('*')
    .eq('status', 'published')
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: true })

  if (error) throw new Error(error.message)
  return (data ?? []) as Service[]
}

export async function getAdminServices(): Promise<Service[]> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('services')
    .select('*')
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: true })

  if (error) throw new Error(error.message)
  return (data ?? []) as Service[]
}

export async function createService(input: ServiceInput): Promise<Service> {
  const client = requireSupabase()
  const { data, error } = await client.from('services').insert(input).select('*').single()
  if (error) throw new Error(error.message)
  return data as Service
}

export async function updateService(id: string, input: Partial<ServiceInput>): Promise<Service> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('services')
    .update(input)
    .eq('id', id)
    .select('*')
    .single()
  if (error) throw new Error(error.message)
  return data as Service
}

export async function deleteService(id: string): Promise<void> {
  const client = requireSupabase()
  const { error } = await client.from('services').delete().eq('id', id)
  if (error) throw new Error(error.message)
}
