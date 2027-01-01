import { Monitor, Moon, Sun, Check } from 'lucide-react'
import { useTheme, type ThemeMode } from '@/contexts/ThemeContext'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

const OPTIONS: Array<{ value: ThemeMode; label: string; icon: typeof Sun }> = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
]

export function ThemeSwitcher({ className }: { className?: string }) {
  const { theme, resolvedTheme, setTheme } = useTheme()

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Theme switcher (current: ${theme})`}
          title={`Theme: ${theme}`}
          className={cn(
            'inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border-primary)] bg-[var(--bg-card)] text-[var(--text-primary)] transition-colors hover:border-[var(--border-secondary)] hover:bg-[var(--bg-secondary)]',
            className,
          )}
        >
          {resolvedTheme === 'dark' ? (
            <Moon className="h-4 w-4" />
          ) : (
            <Sun className="h-4 w-4" />
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[9.5rem]">
        {OPTIONS.map((opt) => {
          const Icon = opt.icon
          const selected = theme === opt.value
          return (
            <DropdownMenuItem
              key={opt.value}
              onSelect={() => setTheme(opt.value)}
              className={cn(selected && 'bg-[var(--bg-secondary)] font-medium')}
            >
              <Icon className="h-4 w-4 text-[var(--text-secondary)]" />
              <span className="flex-1">{opt.label}</span>
              {selected && <Check className="h-3.5 w-3.5 text-[var(--color-primary)]" />}
            </DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
