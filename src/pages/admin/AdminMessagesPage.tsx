import { useEffect, useState } from 'react'
import { Archive, ArchiveRestore, Mail, MailOpen, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { SeoHead } from '@/components/common/SeoHead'
import { EmptyState, ErrorState, PageLoader } from '@/components/common/StateViews'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  deleteContactMessage,
  getAdminMessages,
  updateContactMessage,
} from '@/services/contact.service'
import { formatDate, formatRelativeTime } from '@/lib/utils'
import type { ContactMessage } from '@/types/database'

export function AdminMessagesPage() {
  const [tab, setTab] = useState<'all' | 'unread' | 'archived'>('all')
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selected, setSelected] = useState<ContactMessage | null>(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      setMessages(await getAdminMessages(tab))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load messages.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [tab])

  const openMessage = async (msg: ContactMessage) => {
    setSelected(msg)
    if (!msg.is_read) {
      try {
        const updated = await updateContactMessage(msg.id, { is_read: true })
        setMessages((prev) => prev.map((m) => (m.id === msg.id ? updated : m)))
        setSelected(updated)
      } catch {
        // Ignore silent read update failure
      }
    }
  }

  const toggleRead = async (msg: ContactMessage) => {
    try {
      const updated = await updateContactMessage(msg.id, { is_read: !msg.is_read })
      setMessages((prev) =>
        tab === 'unread' && updated.is_read
          ? prev.filter((m) => m.id !== msg.id)
          : prev.map((m) => (m.id === msg.id ? updated : m)),
      )
      if (selected?.id === msg.id) setSelected(updated)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Update failed')
    }
  }

  const toggleArchive = async (msg: ContactMessage) => {
    try {
      await updateContactMessage(msg.id, { is_archived: !msg.is_archived })
      setMessages((prev) => prev.filter((m) => m.id !== msg.id))
      setSelected(null)
      toast.success(msg.is_archived ? 'Message restored' : 'Message archived')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Update failed')
    }
  }

  const handleDelete = async (msg: ContactMessage) => {
    if (!window.confirm(`Delete message from ${msg.full_name}?`)) return
    try {
      await deleteContactMessage(msg.id)
      setMessages((prev) => prev.filter((m) => m.id !== msg.id))
      setSelected(null)
      toast.success('Message deleted')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed')
    }
  }

  return (
    <>
      <SeoHead title="Contact Messages — PlayLab Vibe Admin" noindex />

      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Contact Messages</h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Private inquiries submitted through the public contact form.
            </p>
          </div>

          <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
            <TabsList>
              <TabsTrigger value="all">Inbox</TabsTrigger>
              <TabsTrigger value="unread">Unread</TabsTrigger>
              <TabsTrigger value="archived">Archived</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {loading ? (
          <PageLoader />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : messages.length === 0 ? (
          <EmptyState
            icon={Mail}
            title="No messages in this view"
            description="New contact form submissions will appear here securely."
          />
        ) : (
          <div className="space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                onClick={() => openMessage(msg)}
                className="group flex cursor-pointer flex-col justify-between gap-3 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-5 transition-colors hover:border-[var(--color-primary)]/50 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[var(--text-primary)]">{msg.full_name}</span>
                    {!msg.is_read && <Badge variant="accent">Unread</Badge>}
                    <Badge variant="outline">{msg.project_type}</Badge>
                    {msg.budget_range && (
                      <Badge variant="secondary">{msg.budget_range}</Badge>
                    )}
                  </div>
                  <p className="truncate text-xs text-[var(--text-muted)]">
                    {msg.email}
                    {msg.company ? ` · ${msg.company}` : ''}
                  </p>
                  <p className="line-clamp-1 text-sm text-[var(--text-secondary)]">
                    {msg.message}
                  </p>
                </div>

                <div
                  className="flex shrink-0 items-center gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className="mr-2 text-xs text-[var(--text-muted)]">
                    {formatRelativeTime(msg.created_at)}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => toggleRead(msg)}
                    title={msg.is_read ? 'Mark unread' : 'Mark read'}
                  >
                    {msg.is_read ? <Mail className="h-4 w-4" /> : <MailOpen className="h-4 w-4" />}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => toggleArchive(msg)}
                    title={msg.is_archived ? 'Restore' : 'Archive'}
                  >
                    {msg.is_archived ? (
                      <ArchiveRestore className="h-4 w-4" />
                    ) : (
                      <Archive className="h-4 w-4" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(msg)}
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Dialog open={Boolean(selected)} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-xl">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{selected.full_name}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="accent">{selected.project_type}</Badge>
                  {selected.budget_range && (
                    <Badge variant="secondary">{selected.budget_range}</Badge>
                  )}
                </div>
                <div className="grid gap-2 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-secondary)]/50 p-4 text-sm">
                  <p>
                    <span className="text-[var(--text-muted)]">Email: </span>
                    <a
                      href={`mailto:${selected.email}`}
                      className="text-[var(--text-primary)] underline"
                    >
                      {selected.email}
                    </a>
                  </p>
                  {selected.company && (
                    <p>
                      <span className="text-[var(--text-muted)]">Company: </span>
                      {selected.company}
                    </p>
                  )}
                  <p>
                    <span className="text-[var(--text-muted)]">Received: </span>
                    {formatDate(selected.created_at, {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-primary)] p-4 text-sm leading-relaxed whitespace-pre-wrap text-[var(--text-primary)]">
                  {selected.message}
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => toggleArchive(selected)}>
                  {selected.is_archived ? 'Restore' : 'Archive'}
                </Button>
                <Button asChild>
                  <a href={`mailto:${selected.email}?subject=Re: PlayLab Vibe Inquiry`}>
                    Reply via Email
                  </a>
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
