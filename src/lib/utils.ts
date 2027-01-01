import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function formatDate(dateString: string | null | undefined, options?: Intl.DateTimeFormatOptions): string {
  if (!dateString) return ''
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(
    'en-US',
    options ?? {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    },
  ).format(date)
}

export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return ''
  const diffMs = Date.now() - date.getTime()
  const diffSec = Math.round(diffMs / 1000)
  if (diffSec < 60) return 'just now'
  const diffMin = Math.round(diffSec / 60)
  if (diffMin < 60) return `${diffMin}m ago`
  const diffHr = Math.round(diffMin / 60)
  if (diffHr < 24) return `${diffHr}h ago`
  const diffDay = Math.round(diffHr / 24)
  if (diffDay < 7) return `${diffDay}d ago`
  return formatDate(dateString)
}

export function calculateReadingTime(text: string): number {
  const plain = text
    .replace(/<[^>]*>/g, ' ')
    .replace(/[#>*_`~[\]()]/g, ' ')
    .trim()
  if (!plain) return 1
  const words = plain.split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / 220))
}

export function extractTextFromTiptap(node: unknown): string {
  if (!node || typeof node !== 'object') return ''
  const current = node as { text?: string; content?: unknown[] }
  let result = typeof current.text === 'string' ? current.text : ''
  if (Array.isArray(current.content)) {
    result += ' ' + current.content.map(extractTextFromTiptap).join(' ')
  }
  return result
}

export function sanitizeUrl(url: string | null | undefined): string | null {
  if (!url) return null
  const trimmed = url.trim()
  if (!trimmed) return null
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) return trimmed
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:') {
      return trimmed
    }
    return null
  } catch {
    return null
  }
}

export function downloadTextFile(filename: string, content: string, mimeType = 'text/markdown;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
