-- PlayLab Vibe — Storage Buckets & Access Policies

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('project-images', 'project-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('blog-images', 'blog-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('site-assets', 'site-assets', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read access for published website assets
DROP POLICY IF EXISTS "Public read access for PlayLab Vibe buckets" ON storage.objects;
CREATE POLICY "Public read access for PlayLab Vibe buckets"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id IN ('project-images', 'blog-images', 'site-assets'));

-- Admin-only uploads
DROP POLICY IF EXISTS "Admins can upload to PlayLab Vibe buckets" ON storage.objects;
CREATE POLICY "Admins can upload to PlayLab Vibe buckets"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id IN ('project-images', 'blog-images', 'site-assets')
    AND public.is_admin()
  );

-- Admin-only updates
DROP POLICY IF EXISTS "Admins can update PlayLab Vibe bucket objects" ON storage.objects;
CREATE POLICY "Admins can update PlayLab Vibe bucket objects"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id IN ('project-images', 'blog-images', 'site-assets')
    AND public.is_admin()
  )
  WITH CHECK (
    bucket_id IN ('project-images', 'blog-images', 'site-assets')
    AND public.is_admin()
  );

-- Admin-only deletes
DROP POLICY IF EXISTS "Admins can delete PlayLab Vibe bucket objects" ON storage.objects;
CREATE POLICY "Admins can delete PlayLab Vibe bucket objects"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id IN ('project-images', 'blog-images', 'site-assets')
    AND public.is_admin()
  );
