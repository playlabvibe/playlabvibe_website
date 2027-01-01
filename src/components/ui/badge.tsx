import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap transition-colors',
  {
    variants: {
      variant: {
        default:
          'border-[var(--border-primary)] bg-[var(--bg-secondary)] text-[var(--text-primary)]',
        accent:
          'border-[var(--color-primary)]/35 bg-[var(--color-primary)]/12 text-[#007a55] dark:text-[var(--color-primary)]',
        secondary:
          'border-transparent bg-[var(--bg-secondary)] text-[var(--text-secondary)]',
        outline:
          'border-[var(--border-primary)] bg-transparent text-[var(--text-secondary)]',
        success:
          'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-[#00E5A0]',
        warning:
          'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400',
        danger:
          'border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-400',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}
