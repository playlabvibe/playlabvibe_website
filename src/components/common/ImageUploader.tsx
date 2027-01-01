import { useRef, useState } from 'react'
import { Loader2, Trash2, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { uploadImageAsset, type StorageBucketName } from '@/services/storage.service'
import { cn, sanitizeUrl } from '@/lib/utils'

export function ImageUploader({
  bucket,
  value,
  onChange,
  folder = 'uploads',
  label = 'Upload image',
  className,
}: {
  bucket: StorageBucketName
  value: string | null
  onChange: (url: string | null) => void
  folder?: string
  label?: string
  className?: string
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const preview = sanitizeUrl(value)

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setUploading(true)
    try {
      const { publicUrl } = await uploadImageAsset(bucket, file, folder)
      onChange(publicUrl)
      toast.success('Image uploaded')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className={cn('space-y-3', className)}>
      {preview ? (
        <div className="relative overflow-hidden rounded-xl border border-[var(--border-primary)] bg-[var(--bg-secondary)]">
          <img
            src={preview}
            alt={label}
            className="aspect-[16/9] w-full object-cover"
          />
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label="Remove image"
            className="absolute right-2.5 top-2.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/75 text-white transition-colors hover:bg-red-600"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="hidden"
          onChange={handleFile}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
          {uploading ? 'Uploading…' : label}
        </Button>
        <Input
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value || null)}
          placeholder="…or paste an image URL"
          className="h-8 flex-1 min-w-[180px] text-xs"
        />
      </div>
      <p className="text-[11px] text-[var(--text-muted)]">
        JPEG, PNG, WebP, or AVIF up to 5 MB. Stored in Supabase bucket <code>{bucket}</code>.
      </p>
    </div>
  )
}
