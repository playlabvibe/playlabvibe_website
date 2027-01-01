import { ALLOWED_IMAGE_MIME_TYPES, MAX_IMAGE_SIZE_BYTES } from '@/lib/constants'
import { requireSupabase } from '@/lib/supabase'
import { slugify } from '@/lib/utils'

export type StorageBucketName = 'project-images' | 'blog-images' | 'site-assets'

export function validateImageFile(file: File): void {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number])) {
    throw new Error('Unsupported file format. Please upload a JPEG, PNG, WebP, or AVIF image.')
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error('Image is too large. Maximum allowed size is 5 MB.')
  }
}

export async function uploadImageAsset(
  bucket: StorageBucketName,
  file: File,
  folder = 'uploads',
): Promise<{ path: string; publicUrl: string }> {
  validateImageFile(file)
  const client = requireSupabase()

  const ext = file.name.split('.').pop()?.toLowerCase() || 'png'
  const baseName = slugify(file.name.replace(/\.[^.]+$/, '')) || 'asset'
  const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${baseName}.${ext}`
  const path = `${folder}/${uniqueName}`

  const { error } = await client.storage.from(bucket).upload(path, file, {
    cacheControl: '3600',
    contentType: file.type,
    upsert: false,
  })

  if (error) throw new Error(error.message)

  const { data } = client.storage.from(bucket).getPublicUrl(path)
  return { path, publicUrl: data.publicUrl }
}

export async function deleteImageAsset(bucket: StorageBucketName, path: string): Promise<void> {
  const client = requireSupabase()
  const { error } = await client.storage.from(bucket).remove([path])
  if (error) throw new Error(error.message)
}
