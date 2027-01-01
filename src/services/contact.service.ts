import { CONTACT_COOLDOWN_KEY, CONTACT_COOLDOWN_MS } from '@/lib/constants'
import { requireSupabase } from '@/lib/supabase'
import type { ContactMessage } from '@/types/database'

export interface ContactSubmissionInput {
  full_name: string
  email: string
  company?: string | null
  project_type: string
  budget_range?: string | null
  message: string
}

export function getContactCooldownRemainingMs(): number {
  try {
    const raw = window.localStorage.getItem(CONTACT_COOLDOWN_KEY)
    if (!raw) return 0
    const lastTs = Number(raw)
    if (!Number.isFinite(lastTs)) return 0
    return Math.max(0, CONTACT_COOLDOWN_MS - (Date.now() - lastTs))
  } catch {
    return 0
  }
}

export async function submitContactMessage(input: ContactSubmissionInput): Promise<void> {
  const remaining = getContactCooldownRemainingMs()
  if (remaining > 0) {
    throw new Error(
      `Please wait ${Math.ceil(remaining / 1000)} seconds before sending another message.`,
    )
  }

  const client = requireSupabase()
  const { error } = await client.from('contact_messages').insert({
    full_name: input.full_name.trim(),
    email: input.email.trim(),
    company: input.company?.trim() || null,
    project_type: input.project_type.trim(),
    budget_range: input.budget_range?.trim() || null,
    message: input.message.trim(),
    is_read: false,
    is_archived: false,
  })

  if (error) throw new Error(error.message)

  try {
    window.localStorage.setItem(CONTACT_COOLDOWN_KEY, String(Date.now()))
  } catch {
    // Ignore storage errors
  }
}

export async function getAdminMessages(
  filter: 'all' | 'unread' | 'archived' = 'all',
): Promise<ContactMessage[]> {
  const client = requireSupabase()
  let query = client
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false })

  if (filter === 'unread') {
    query = query.eq('is_read', false).eq('is_archived', false)
  } else if (filter === 'archived') {
    query = query.eq('is_archived', true)
  } else {
    query = query.eq('is_archived', false)
  }

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return (data ?? []) as ContactMessage[]
}

export async function getUnreadMessageCount(): Promise<number> {
  const client = requireSupabase()
  const { count, error } = await client
    .from('contact_messages')
    .select('id', { count: 'exact', head: true })
    .eq('is_read', false)
    .eq('is_archived', false)
  if (error) return 0
  return count ?? 0
}

export async function updateContactMessage(
  id: string,
  updates: Partial<Pick<ContactMessage, 'is_read' | 'is_archived'>>,
): Promise<ContactMessage> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('contact_messages')
    .update(updates)
    .eq('id', id)
    .select('*')
    .single()
  if (error) throw new Error(error.message)
  return data as ContactMessage
}

export async function deleteContactMessage(id: string): Promise<void> {
  const client = requireSupabase()
  const { error } = await client.from('contact_messages').delete().eq('id', id)
  if (error) throw new Error(error.message)
}
