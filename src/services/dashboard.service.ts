import { requireSupabase } from '@/lib/supabase'
import type { ContactMessage, DashboardActivityItem, DashboardStats } from '@/types/database'

export async function getDashboardStats(): Promise<DashboardStats> {
  const client = requireSupabase()

  const [
    totalProjectsRes,
    publishedProjectsRes,
    totalPostsRes,
    publishedPostsRes,
    totalMessagesRes,
    unreadMessagesRes,
    recentMessagesRes,
    recentProjectsRes,
    recentPostsRes,
    recentServicesRes,
  ] = await Promise.all([
    client.from('projects').select('id', { count: 'exact', head: true }),
    client.from('projects').select('id', { count: 'exact', head: true }).eq('status', 'published'),
    client.from('blog_posts').select('id', { count: 'exact', head: true }),
    client.from('blog_posts').select('id', { count: 'exact', head: true }).eq('status', 'published'),
    client.from('contact_messages').select('id', { count: 'exact', head: true }),
    client
      .from('contact_messages')
      .select('id', { count: 'exact', head: true })
      .eq('is_read', false)
      .eq('is_archived', false),
    client
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5),
    client
      .from('projects')
      .select('id, title, status, updated_at')
      .order('updated_at', { ascending: false })
      .limit(4),
    client
      .from('blog_posts')
      .select('id, title, status, updated_at')
      .order('updated_at', { ascending: false })
      .limit(4),
    client
      .from('services')
      .select('id, title, status, updated_at')
      .order('updated_at', { ascending: false })
      .limit(3),
  ])

  const firstError =
    totalProjectsRes.error ||
    publishedProjectsRes.error ||
    totalPostsRes.error ||
    publishedPostsRes.error ||
    totalMessagesRes.error ||
    unreadMessagesRes.error ||
    recentMessagesRes.error

  if (firstError) throw new Error(firstError.message)

  const recentMessages = (recentMessagesRes.data ?? []) as ContactMessage[]

  const activity: DashboardActivityItem[] = [
    ...(recentProjectsRes.data ?? []).map((p) => ({
      id: `project-${p.id}`,
      type: 'project' as const,
      title: p.title as string,
      status: p.status as string,
      timestamp: p.updated_at as string,
      href: `/admin/projects/${p.id}`,
    })),
    ...(recentPostsRes.data ?? []).map((b) => ({
      id: `blog-${b.id}`,
      type: 'blog' as const,
      title: b.title as string,
      status: b.status as string,
      timestamp: b.updated_at as string,
      href: `/admin/blog/${b.id}`,
    })),
    ...(recentServicesRes.data ?? []).map((s) => ({
      id: `service-${s.id}`,
      type: 'service' as const,
      title: s.title as string,
      status: s.status as string,
      timestamp: s.updated_at as string,
      href: '/admin/services',
    })),
    ...recentMessages.map((m) => ({
      id: `msg-${m.id}`,
      type: 'message' as const,
      title: `Inquiry from ${m.full_name}`,
      status: m.is_read ? 'read' : 'unread',
      timestamp: m.created_at,
      href: '/admin/messages',
    })),
  ]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 8)

  return {
    totalProjects: totalProjectsRes.count ?? 0,
    publishedProjects: publishedProjectsRes.count ?? 0,
    totalPosts: totalPostsRes.count ?? 0,
    publishedPosts: publishedPostsRes.count ?? 0,
    totalMessages: totalMessagesRes.count ?? 0,
    unreadMessages: unreadMessagesRes.count ?? 0,
    recentMessages,
    recentActivity: activity,
  }
}
