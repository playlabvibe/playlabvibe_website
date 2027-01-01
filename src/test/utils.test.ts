import { describe, expect, it } from 'vitest'
import {
  calculateReadingTime,
  sanitizeUrl,
  slugify,
} from '@/lib/utils'
import { htmlToMarkdown, markdownToHtml, sanitizeHtml } from '@/lib/markdown'

describe('utils', () => {
  it('slugifies titles cleanly', () => {
    expect(slugify('PlayLab Vibe — AI & Automation!')).toBe('playlab-vibe-ai-automation')
    expect(slugify("Building Developer's Tools")).toBe('building-developers-tools')
    expect(slugify('  Multiple   Spaces  ')).toBe('multiple-spaces')
  })

  it('calculates reading time with minimum of 1 minute', () => {
    expect(calculateReadingTime('short text')).toBe(1)
    const words500 = Array.from({ length: 500 }, () => 'word').join(' ')
    expect(calculateReadingTime(words500)).toBe(3)
  })

  it('strips XSS payloads from HTML via sanitizeHtml', () => {
    const dirty = '<p>Safe</p><script>alert(1)</script><img src="x" onerror="alert(2)" /><a href="javascript:alert(3)">bad</a>'
    const clean = sanitizeHtml(dirty)
    expect(clean).toContain('<p>Safe</p>')
    expect(clean).not.toContain('<script')
    expect(clean).not.toContain('onerror')
    expect(clean).not.toContain('javascript:')
  })

  it('validates URLs safely', () => {
    expect(sanitizeUrl('https://playlabvibe.com')).toBe('https://playlabvibe.com')
    expect(sanitizeUrl('/projects/demo')).toBe('/projects/demo')
    expect(sanitizeUrl('mailto:hello@playlabvibe.com')).toBe('mailto:hello@playlabvibe.com')
    expect(sanitizeUrl('javascript:alert(1)')).toBeNull()
    expect(sanitizeUrl('data:text/html,<script>alert(1)</script>')).toBeNull()
  })

  it('converts markdown to safe HTML and back to markdown', () => {
    const md = '## Hello World\n\nThis is **bold** and *italic*.'
    const html = markdownToHtml(md)
    expect(html).toContain('<h2')
    expect(html).toContain('<strong>bold</strong>')
    const back = htmlToMarkdown(html)
    expect(back).toContain('## Hello World')
    expect(back).toContain('**bold**')
  })
})
