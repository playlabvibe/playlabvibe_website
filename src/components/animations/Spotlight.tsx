/**
 * Aceternity UI-inspired subtle Spotlight effect
 */
import { cn } from '@/lib/utils'

export function Spotlight({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute -top-24 left-1/2 h-[420px] w-[760px] max-w-[140vw] -translate-x-1/2 rounded-full opacity-60 blur-3xl',
        className,
      )}
      style={{
        background:
          'radial-gradient(ellipse at center, rgba(0, 229, 160, 0.22) 0%, rgba(0, 229, 160, 0.05) 45%, transparent 72%)',
      }}
    />
  )
}
