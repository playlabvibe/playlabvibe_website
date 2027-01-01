/**
 * Magic UI-inspired subtle animated border beam
 */
import * as React from 'react'
import { cn } from '@/lib/utils'

export function BorderBeam({
  duration = 10,
  className,
}: {
  duration?: number
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]',
        className,
      )}
    >
      <span
        className="animate-border-beam absolute -inset-[100%]"
        style={
          {
            '--beam-duration': `${duration}s`,
            background:
              'conic-gradient(from 0deg, transparent 0deg, transparent 300deg, rgba(0,229,160,0.45) 335deg, transparent 360deg)',
          } as React.CSSProperties
        }
      />
      <span className="absolute inset-[1px] rounded-[inherit] bg-[var(--bg-card)]" />
    </span>
  )
}
