import * as React from 'react'
import { Check, Copy } from 'lucide-react'
import { common, createLowlight } from 'lowlight'
import { markdownToHtml, sanitizeHtml } from '@/lib/markdown'
import { sanitizeUrl, slugify } from '@/lib/utils'
import type { TiptapJSONContent } from '@/types/database'

const lowlight = createLowlight(common)

export interface TocHeading {
  id: string
  text: string
  level: 2 | 3
}

export function extractTocFromTiptap(doc?: TiptapJSONContent | null): TocHeading[] {
  const headings: TocHeading[] = []
  if (!doc || !Array.isArray(doc.content)) return headings

  for (const node of doc.content) {
    if (node.type === 'heading' && (node.attrs?.level === 2 || node.attrs?.level === 3)) {
      const text = (node.content ?? [])
        .map((c) => c.text ?? '')
        .join('')
        .trim()
      if (text) {
        headings.push({
          id: slugify(text),
          text,
          level: node.attrs.level as 2 | 3,
        })
      }
    }
  }
  return headings
}

type HastNode = {
  type: 'element' | 'text'
  tagName?: string
  properties?: { className?: string[] }
  value?: string
  children?: HastNode[]
}

function renderHast(nodes: HastNode[], keyPrefix = 'h'): React.ReactNode {
  return nodes.map((node, index) => {
    if (node.type === 'text') {
      return node.value
    }
    const Tag = (node.tagName ?? 'span') as keyof React.JSX.IntrinsicElements
    const className = node.properties?.className?.join(' ')
    return (
      <Tag key={`${keyPrefix}-${index}`} className={className}>
        {node.children ? renderHast(node.children, `${keyPrefix}-${index}`) : null}
      </Tag>
    )
  })
}

function CodeBlockView({ code, language }: { code: string; language?: string }) {
  const [copied, setCopied] = React.useState(false)

  const highlighted = React.useMemo(() => {
    try {
      if (language && lowlight.registered(language)) {
        return lowlight.highlight(language, code).children as HastNode[]
      }
      return lowlight.highlightAuto(code).children as HastNode[]
    } catch {
      return null
    }
  }, [code, language])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Ignore clipboard failures
    }
  }

  return (
    <div className="group relative my-6 overflow-hidden rounded-xl border border-[var(--border-primary)] bg-[#0A0A0A]">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-xs text-neutral-400">
        <span className="font-mono uppercase tracking-wider">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-xs text-neutral-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#00E5A0]" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy
            </>
          )}
        </button>
      </div>
      <pre className="!m-0 !rounded-none !border-0 !bg-transparent overflow-x-auto p-4 text-sm leading-relaxed text-neutral-100">
        <code>{highlighted ? renderHast(highlighted) : code}</code>
      </pre>
    </div>
  )
}

function renderInlineMarks(node: TiptapJSONContent, key: string): React.ReactNode {
  let content: React.ReactNode = node.text ?? ''
  if (!Array.isArray(node.marks)) return content

  for (const mark of node.marks) {
    if (mark.type === 'bold') {
      content = <strong key={`${key}-b`}>{content}</strong>
    } else if (mark.type === 'italic') {
      content = <em key={`${key}-i`}>{content}</em>
    } else if (mark.type === 'strike') {
      content = <s key={`${key}-s`}>{content}</s>
    } else if (mark.type === 'code') {
      content = <code key={`${key}-c`}>{content}</code>
    } else if (mark.type === 'link') {
      const safeHref = sanitizeUrl(mark.attrs?.href as string | undefined)
      if (safeHref) {
        const isExternal = safeHref.startsWith('http')
        content = (
          <a
            key={`${key}-a`}
            href={safeHref}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
          >
            {content}
          </a>
        )
      }
    }
  }
  return content
}

function renderNode(node: TiptapJSONContent, key: string): React.ReactNode {
  const children = node.content?.map((child, idx) => renderNode(child, `${key}-${idx}`))

  switch (node.type) {
    case 'doc':
      return <>{children}</>
    case 'text':
      return renderInlineMarks(node, key)
    case 'hardBreak':
      return <br key={key} />
    case 'paragraph':
      return <p key={key}>{children}</p>
    case 'heading': {
      const level = Number(node.attrs?.level ?? 2)
      const plain = (node.content ?? []).map((c) => c.text ?? '').join('')
      const id = slugify(plain)
      if (level === 1) return <h1 key={key} id={id}>{children}</h1>
      if (level === 3) return <h3 key={key} id={id}>{children}</h3>
      return <h2 key={key} id={id}>{children}</h2>
    }
    case 'bulletList':
      return <ul key={key}>{children}</ul>
    case 'orderedList':
      return <ol key={key}>{children}</ol>
    case 'listItem':
      return <li key={key}>{children}</li>
    case 'blockquote':
      return <blockquote key={key}>{children}</blockquote>
    case 'horizontalRule':
      return <hr key={key} />
    case 'codeBlock': {
      const code = (node.content ?? []).map((c) => c.text ?? '').join('')
      const language = typeof node.attrs?.language === 'string' ? node.attrs.language : undefined
      return <CodeBlockView key={key} code={code} language={language} />
    }
    case 'image': {
      const src = sanitizeUrl(node.attrs?.src as string | undefined)
      if (!src) return null
      return (
        <figure key={key} className="my-6">
          <img
            src={src}
            alt={(node.attrs?.alt as string) ?? ''}
            loading="lazy"
            className="w-full rounded-xl border border-[var(--border-primary)] object-cover"
          />
          {typeof node.attrs?.title === 'string' && node.attrs.title && (
            <figcaption className="mt-2 text-center text-xs text-[var(--text-muted)]">
              {node.attrs.title}
            </figcaption>
          )}
        </figure>
      )
    }
    case 'table':
      return (
        <div key={key} className="my-6 overflow-x-auto">
          <table>{children}</table>
        </div>
      )
    case 'tableRow':
      return <tr key={key}>{children}</tr>
    case 'tableHeader':
      return <th key={key}>{children}</th>
    case 'tableCell':
      return <td key={key}>{children}</td>
    default:
      return children ?? null
  }
}

export function ArticleContent({
  content,
  markdown,
}: {
  content?: TiptapJSONContent | null
  markdown?: string | null
}) {
  const hasTiptap = Boolean(content && Array.isArray(content.content) && content.content.length > 0)

  if (hasTiptap && content) {
    return (
      <div className="playlab-prose prose max-w-none dark:prose-invert">
        {renderNode(content, 'root')}
      </div>
    )
  }

  if (markdown?.trim()) {
    const safeHtml = sanitizeHtml(markdownToHtml(markdown))
    return (
      <div
        className="playlab-prose prose max-w-none dark:prose-invert"
        dangerouslySetInnerHTML={{ __html: safeHtml }}
      />
    )
  }

  return (
    <p className="text-sm text-[var(--text-muted)] italic">No article content available yet.</p>
  )
}
