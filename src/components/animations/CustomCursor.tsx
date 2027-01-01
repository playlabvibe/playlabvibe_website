import { useEffect, useRef, useState } from 'react'

/**
 * Subtle desktop-only custom cursor accent.
 * - Never hides the native cursor.
 * - Disabled on touch devices and prefers-reduced-motion.
 * - Automatically pauses requestAnimationFrame when idle.
 */
export function CustomCursor() {
  const [enabled, setEnabled] = useState(false)
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    const check = () => setEnabled(finePointer.matches && !reducedMotion.matches)
    check()

    finePointer.addEventListener('change', check)
    reducedMotion.addEventListener('change', check)
    return () => {
      finePointer.removeEventListener('change', check)
      reducedMotion.removeEventListener('change', check)
    }
  }, [])

  useEffect(() => {
    if (!enabled) return
    const dot = dotRef.current
    const ring = ringRef.current
    if (!dot || !ring) return

    let targetX = -100
    let targetY = -100
    let ringX = -100
    let ringY = -100
    let hovering = false
    let visible = false
    let rafId = 0

    const updateTransforms = () => {
      const scale = hovering ? 1.65 : 1
      dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%) scale(${hovering ? 0.65 : 1})`
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${scale})`
      dot.style.opacity = visible ? '1' : '0'
      ring.style.opacity = visible ? (hovering ? '0.9' : '0.45') : '0'
    }

    const tick = () => {
      const dx = targetX - ringX
      const dy = targetY - ringY
      ringX += dx * 0.18
      ringY += dy * 0.18
      updateTransforms()

      if (Math.abs(dx) > 0.15 || Math.abs(dy) > 0.15) {
        rafId = requestAnimationFrame(tick)
      } else {
        ringX = targetX
        ringY = targetY
        updateTransforms()
        rafId = 0
      }
    }

    const startLoop = () => {
      if (!rafId) rafId = requestAnimationFrame(tick)
    }

    const isInteractive = (el: EventTarget | null) => {
      if (!(el instanceof Element)) return false
      return Boolean(el.closest('a, button, [role="button"], input, textarea, select, label, [data-cursor="interactive"]'))
    }

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX
      targetY = e.clientY
      if (!visible) {
        visible = true
        ringX = targetX
        ringY = targetY
      }
      hovering = isInteractive(e.target)
      startLoop()
    }

    const onLeave = () => {
      visible = false
      updateTransforms()
    }

    const onOver = (e: MouseEvent) => {
      hovering = isInteractive(e.target)
      startLoop()
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('mouseover', onOver, { passive: true })
    document.addEventListener('mouseleave', onLeave)

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseover', onOver)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9999] h-2 w-2 rounded-full bg-[var(--color-primary)] opacity-0 transition-opacity duration-200 will-change-transform"
      />
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9998] h-8 w-8 rounded-full border border-[var(--color-primary)] opacity-0 transition-opacity duration-200 will-change-transform"
      />
    </>
  )
}
