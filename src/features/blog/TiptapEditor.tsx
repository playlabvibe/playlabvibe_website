import { useRef, useState } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import LinkExtension from '@tiptap/extension-link'
import ImageExtension from '@tiptap/extension-image'
import Placeholder from '@tiptap/extension-placeholder'
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight'
import Table from '@tiptap/extension-table'
import TableRow from '@tiptap/extension-table-row'
import TableHeader from '@tiptap/extension-table-header'
import TableCell from '@tiptap/extension-table-cell'
import { common, createLowlight } from 'lowlight'
import {
  Bold,
  Code,
  Download,
  Eye,
  FileCode2,
  Heading1,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Loader2,
  Quote,
  Redo2,
  Table as TableIcon,
  Trash2,
  Undo2,
  Upload,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { ArticleContent } from '@/features/blog/ArticleContent'
import { uploadImageAsset } from '@/services/storage.service'
import { htmlToMarkdown, markdownToHtml } from '@/lib/markdown'
import { cn, downloadTextFile, sanitizeUrl } from '@/lib/utils'
import type { TiptapJSONContent } from '@/types/database'

const lowlight = createLowlight(common)

function ToolbarButton({
  active,
  disabled,
  onClick,
  title,
  children,
}: {
  active?: boolean
  disabled?: boolean
  onClick: () => void
  title: string
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] disabled:pointer-events-none disabled:opacity-40',
        active && 'bg-[var(--color-primary)]/18 text-[#007a55] dark:text-[var(--color-primary)]',
      )}
    >
      {children}
    </button>
  )
}

export function TiptapEditor({
  initialContent,
  slugForExport = 'article',
  onChange,
}: {
  initialContent: TiptapJSONContent
  slugForExport?: string
  onChange: (payload: { json: TiptapJSONContent; markdown: string; html: string }) => void
}) {
  const imageInputRef = useRef<HTMLInputElement>(null)
  const mdFileInputRef = useRef<HTMLInputElement>(null)
  const [mode, setMode] = useState<'edit' | 'preview'>('edit')
  const [uploadingImage, setUploadingImage] = useState(false)
  const [mdDialogOpen, setMdDialogOpen] = useState(false)
  const [mdImportText, setMdImportText] = useState('')
  const [currentJson, setCurrentJson] = useState<TiptapJSONContent>(initialContent)

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        heading: { levels: [1, 2, 3] },
      }),
      CodeBlockLowlight.configure({ lowlight }),
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: {
          rel: 'noopener noreferrer',
          target: '_blank',
        },
      }),
      ImageExtension.configure({
        inline: false,
        allowBase64: false,
      }),
      Placeholder.configure({
        placeholder: 'Write your technical article here… Use headings, code blocks, lists, and tables.',
      }),
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
    ],
    content:
      initialContent && Object.keys(initialContent).length > 0
        ? initialContent
        : '<p></p>',
    editorProps: {
      attributes: {
        class: 'playlab-prose prose max-w-none dark:prose-invert px-5 py-4 focus:outline-none',
      },
    },
    onUpdate: ({ editor: instance }) => {
      const json = instance.getJSON() as TiptapJSONContent
      const html = instance.getHTML()
      const markdown = htmlToMarkdown(html)
      setCurrentJson(json)
      onChange({ json, markdown, html })
    },
  })

  if (!editor) return null

  const setLink = () => {
    const previousUrl = editor.getAttributes('link').href as string | undefined
    const raw = window.prompt('Enter link URL (https://...)', previousUrl ?? '')
    if (raw === null) return
    if (raw === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }
    const safe = sanitizeUrl(raw)
    if (!safe) {
      toast.error('Please enter a valid http, https, or mailto URL.')
      return
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: safe }).run()
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploadingImage(true)
    try {
      const { publicUrl } = await uploadImageAsset('blog-images', file, 'inline')
      editor.chain().focus().setImage({ src: publicUrl, alt: file.name }).run()
      toast.success('Image inserted')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Image upload failed')
    } finally {
      setUploadingImage(false)
    }
  }

  const applyMarkdownImport = (md: string) => {
    if (!md.trim()) return
    const html = markdownToHtml(md)
    editor.commands.setContent(html, true)
    setMdDialogOpen(false)
    setMdImportText('')
    toast.success('Markdown imported into editor')
  }

  const handleMdFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const text = await file.text()
    applyMarkdownImport(text)
  }

  const handleExportMarkdown = () => {
    const md = htmlToMarkdown(editor.getHTML())
    downloadTextFile(`${slugForExport || 'article'}.md`, md)
    toast.success('Exported Markdown file')
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)]">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-primary)] bg-[var(--bg-secondary)]/60 p-2">
        <div className="flex flex-wrap items-center gap-0.5">
          <ToolbarButton
            title="Heading 1"
            active={editor.isActive('heading', { level: 1 })}
            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          >
            <Heading1 className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            title="Heading 2"
            active={editor.isActive('heading', { level: 2 })}
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          >
            <Heading2 className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            title="Heading 3"
            active={editor.isActive('heading', { level: 3 })}
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          >
            <Heading3 className="h-4 w-4" />
          </ToolbarButton>

          <span className="mx-1 h-5 w-px bg-[var(--border-primary)]" />

          <ToolbarButton
            title="Bold"
            active={editor.isActive('bold')}
            onClick={() => editor.chain().focus().toggleBold().run()}
          >
            <Bold className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            title="Italic"
            active={editor.isActive('italic')}
            onClick={() => editor.chain().focus().toggleItalic().run()}
          >
            <Italic className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            title="Inline Code"
            active={editor.isActive('code')}
            onClick={() => editor.chain().focus().toggleCode().run()}
          >
            <Code className="h-4 w-4" />
          </ToolbarButton>

          <span className="mx-1 h-5 w-px bg-[var(--border-primary)]" />

          <ToolbarButton
            title="Bullet List"
            active={editor.isActive('bulletList')}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
          >
            <List className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            title="Ordered List"
            active={editor.isActive('orderedList')}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
          >
            <ListOrdered className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            title="Blockquote"
            active={editor.isActive('blockquote')}
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
          >
            <Quote className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            title="Code Block"
            active={editor.isActive('codeBlock')}
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          >
            <FileCode2 className="h-4 w-4" />
          </ToolbarButton>

          <span className="mx-1 h-5 w-px bg-[var(--border-primary)]" />

          <ToolbarButton title="Insert Link" active={editor.isActive('link')} onClick={setLink}>
            <LinkIcon className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            title="Upload Image"
            disabled={uploadingImage}
            onClick={() => imageInputRef.current?.click()}
          >
            {uploadingImage ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ImageIcon className="h-4 w-4" />
            )}
          </ToolbarButton>
          <ToolbarButton
            title="Insert Table"
            onClick={() =>
              editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
            }
          >
            <TableIcon className="h-4 w-4" />
          </ToolbarButton>
          {editor.isActive('table') && (
            <ToolbarButton
              title="Delete Table"
              onClick={() => editor.chain().focus().deleteTable().run()}
            >
              <Trash2 className="h-4 w-4 text-red-500" />
            </ToolbarButton>
          )}

          <span className="mx-1 h-5 w-px bg-[var(--border-primary)]" />

          <ToolbarButton
            title="Undo"
            disabled={!editor.can().undo()}
            onClick={() => editor.chain().focus().undo().run()}
          >
            <Undo2 className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            title="Redo"
            disabled={!editor.can().redo()}
            onClick={() => editor.chain().focus().redo().run()}
          >
            <Redo2 className="h-4 w-4" />
          </ToolbarButton>
        </div>

        <div className="flex items-center gap-1.5">
          <Button type="button" variant="ghost" size="sm" onClick={() => setMdDialogOpen(true)}>
            <Upload className="h-3.5 w-3.5" />
            Import MD
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={handleExportMarkdown}>
            <Download className="h-3.5 w-3.5" />
            Export MD
          </Button>
          <Button
            type="button"
            variant={mode === 'preview' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setMode((m) => (m === 'edit' ? 'preview' : 'edit'))}
          >
            <Eye className="h-3.5 w-3.5" />
            {mode === 'preview' ? 'Edit' : 'Preview'}
          </Button>
        </div>
      </div>

      {/* Hidden inputs */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="hidden"
        onChange={handleImageUpload}
      />
      <input
        ref={mdFileInputRef}
        type="file"
        accept=".md,.markdown,.txt"
        className="hidden"
        onChange={handleMdFile}
      />

      {/* Editor or Preview */}
      {mode === 'edit' ? (
        <EditorContent editor={editor} />
      ) : (
        <div className="min-h-[420px] px-6 py-5">
          <ArticleContent content={currentJson} />
        </div>
      )}

      {/* Markdown Import Dialog */}
      <Dialog open={mdDialogOpen} onOpenChange={setMdDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Import Markdown</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-[var(--text-secondary)]">
            Paste Markdown content below or upload a <code>.md</code> file. This replaces the current editor content.
          </p>
          <div className="space-y-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => mdFileInputRef.current?.click()}
            >
              <Upload className="h-3.5 w-3.5" />
              Choose .md file
            </Button>
            <Textarea
              rows={10}
              value={mdImportText}
              onChange={(e) => setMdImportText(e.target.value)}
              placeholder="# Heading&#10;&#10;Paste your markdown here..."
              className="font-mono text-xs"
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setMdDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={() => applyMarkdownImport(mdImportText)}>
              Import into Editor
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
