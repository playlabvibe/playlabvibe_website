import DOMPurify from 'dompurify'
import { marked } from 'marked'
import TurndownService from 'turndown'

export function sanitizeHtml(dirty: string): string {
  return DOMPurify.sanitize(dirty, {
    USE_PROFILES: { html: true },
    ADD_ATTR: ['target', 'rel', 'id', 'class'],
    FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus'],
  })
}

export function markdownToHtml(markdown: string): string {
  const raw = marked.parse(markdown, { gfm: true, breaks: false, async: false }) as string
  return sanitizeHtml(raw)
}

const turndown = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced',
  bulletListMarker: '-',
})

turndown.addRule('tables', {
  filter: ['table'],
  replacement: (_content, node) => {
    const table = node as HTMLTableElement
    const rows = Array.from(table.querySelectorAll('tr'))
    if (rows.length === 0) return ''
    const matrix = rows.map((row) =>
      Array.from(row.querySelectorAll('th, td')).map(
        (cell) => cell.textContent?.trim().replace(/\|/g, '\\|') ?? '',
      ),
    )
    const header = `| ${matrix[0].join(' | ')} |`
    const sep = `| ${matrix[0].map(() => '---').join(' | ')} |`
    const body = matrix.slice(1).map((r) => `| ${r.join(' | ')} |`)
    return `\n\n${[header, sep, ...body].join('\n')}\n\n`
  },
})

export function htmlToMarkdown(html: string): string {
  if (!html.trim()) return ''
  return turndown.turndown(html)
}
