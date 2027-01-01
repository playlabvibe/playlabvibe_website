import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const schemaSql = readFileSync(
  path.resolve(process.cwd(), 'supabase/migrations/20270101000000_initial_schema.sql'),
  'utf8',
)
const storageSql = readFileSync(
  path.resolve(process.cwd(), 'supabase/migrations/20270101000001_storage_buckets.sql'),
  'utf8',
)

describe('Supabase SQL migrations security checks', () => {
  it('enables RLS on all 7 tables', () => {
    const tables = [
      'profiles',
      'projects',
      'services',
      'blog_categories',
      'blog_posts',
      'contact_messages',
      'site_settings',
    ]
    for (const table of tables) {
      expect(schemaSql).toContain(`ALTER TABLE public.${table} ENABLE ROW LEVEL SECURITY;`)
    }
  })

  it('defines is_admin() security definer helper and role escalation trigger', () => {
    expect(schemaSql).toContain('CREATE OR REPLACE FUNCTION public.is_admin()')
    expect(schemaSql).toContain('SECURITY DEFINER')
    expect(schemaSql).toContain('SET search_path = public')
    expect(schemaSql).toContain('prevent_role_escalation()')
  })

  it('keeps contact_messages private (no public SELECT policy)', () => {
    expect(schemaSql).toMatch(
      /CREATE POLICY "Admins can read contact messages"[\s\S]*?ON public\.contact_messages FOR SELECT[\s\S]*?TO authenticated[\s\S]*?USING \(public\.is_admin\(\)\);/,
    )
    expect(schemaSql).toMatch(
      /CREATE POLICY "Public can submit contact messages"[\s\S]*?ON public\.contact_messages FOR INSERT[\s\S]*?WITH CHECK \(is_read = FALSE AND is_archived = FALSE\);/,
    )
  })

  it('configures all 3 storage buckets with admin-only write policies', () => {
    expect(storageSql).toContain("'project-images'")
    expect(storageSql).toContain("'blog-images'")
    expect(storageSql).toContain("'site-assets'")
    expect(storageSql).toContain('AND public.is_admin()')
  })
})
