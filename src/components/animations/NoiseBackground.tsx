/**
 * Adapted from React Frame — Noise Background (https://reactframe.com/r/noise-background.json)
 * Customized for PlayLab Vibe with monochrome + #00E5A0 palettes, IntersectionObserver pause,
 * and prefers-reduced-motion support.
 */
import * as React from 'react'
import { cn } from '@/lib/utils'

interface NoiseBlob {
  x: number
  y: number
  rx: number
  ry: number
  color: string
  opacity: number
}

interface NoiseTheme {
  backgroundColor: string
  blobs: NoiseBlob[]
}

const THEMES: Record<'playlab-dark' | 'playlab-light' | 'obsidian', NoiseTheme> = {
  'playlab-dark': {
    backgroundColor: '#000000',
    blobs: [
      { x: 0.78, y: 0.18, rx: 0.45, ry: 0.62, color: '#00E5A0', opacity: 0.14 },
      { x: 0.18, y: 0.78, rx: 0.36, ry: 0.5, color: '#00C98B', opacity: 0.08 },
    ],
  },
  'playlab-light': {
    backgroundColor: '#FFFFFF',
    blobs: [
      { x: 0.78, y: 0.2, rx: 0.42, ry: 0.58, color: '#00E5A0', opacity: 0.13 },
      { x: 0.16, y: 0.78, rx: 0.34, ry: 0.48, color: '#00C98B', opacity: 0.07 },
    ],
  },
  obsidian: { backgroundColor: '#070707', blobs: [] },
}

export interface NoiseBackgroundProps extends Omit<React.ComponentPropsWithoutRef<'div'>, 'children'> {
  colorTheme?: keyof typeof THEMES
  noiseOpacity?: number
  noiseSpeed?: number
  grainSize?: number
  vignetteEnabled?: boolean
  vignetteIntensity?: number
  animateBlobs?: boolean
  animateSpeed?: number
}

function hexToRgb(hex: string): [number, number, number] {
  const c = (hex || '#000000').replace('#', '')
  const full = c.length === 3 ? c.split('').map((x) => x + x).join('') : c
  return [
    parseInt(full.slice(0, 2), 16) || 0,
    parseInt(full.slice(2, 4), 16) || 0,
    parseInt(full.slice(4, 6), 16) || 0,
  ]
}

export function NoiseBackground({
  colorTheme = 'playlab-dark',
  noiseOpacity = 0.055,
  noiseSpeed = 12,
  grainSize = 140,
  vignetteEnabled = true,
  vignetteIntensity = 0.35,
  animateBlobs = true,
  animateSpeed = 0.45,
  className,
  ...props
}: NoiseBackgroundProps) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)

  const theme = THEMES[colorTheme]
  const liveRef = React.useRef({
    theme,
    colorTheme,
    noiseOpacity,
    noiseSpeed,
    grainSize,
    vignetteEnabled,
    vignetteIntensity,
    animateBlobs,
    animateSpeed,
  })

  React.useEffect(() => {
    liveRef.current = {
      theme,
      colorTheme,
      noiseOpacity,
      noiseSpeed,
      grainSize,
      vignetteEnabled,
      vignetteIntensity,
      animateBlobs,
      animateSpeed,
    }
  })

  React.useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const noiseCanvas = document.createElement('canvas')
    const noiseCtx = noiseCanvas.getContext('2d')
    if (!noiseCtx) return

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    let cachedPattern: CanvasPattern | null = null
    let lastNoiseUpdate = -99999
    let lastGrainSize = -1
    let width = 0
    let height = 0
    let time = 0
    let lastTs = 0
    let rafId = 0
    let isVisible = true

    const buildNoise = (size: number) => {
      noiseCanvas.width = size
      noiseCanvas.height = size
      const id = noiseCtx.createImageData(size, size)
      const d = id.data
      for (let i = 0; i < d.length; i += 4) {
        const v = (Math.random() * 255) | 0
        d[i] = d[i + 1] = d[i + 2] = v
        d[i + 3] = 255
      }
      noiseCtx.putImageData(id, 0, 0)
      cachedPattern = ctx.createPattern(noiseCanvas, 'repeat')
    }

    const drawFrame = (ts: number) => {
      const live = liveRef.current
      if (!width || !height) return

      const dt = lastTs ? Math.min((ts - lastTs) / 1000, 0.05) : 0
      lastTs = ts
      time += dt

      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = live.theme.backgroundColor
      ctx.fillRect(0, 0, width, height)

      for (let i = 0; i < live.theme.blobs.length; i++) {
        const blob = live.theme.blobs[i]
        const shouldDrift = live.animateBlobs && !prefersReducedMotion
        const driftX = shouldDrift ? Math.sin(time * 0.14 * live.animateSpeed + i * 2.4) * 0.05 : 0
        const driftY = shouldDrift ? Math.cos(time * 0.1 * live.animateSpeed + i * 1.7) * 0.04 : 0
        const bx = (blob.x + driftX) * width
        const by = (blob.y + driftY) * height
        const rx = blob.rx * width
        const ry = blob.ry * width
        if (rx <= 0 || ry <= 0) continue

        const [r, g, b] = hexToRgb(blob.color)
        ctx.save()
        ctx.translate(bx, by)
        ctx.scale(rx / ry, 1)

        const o = blob.opacity
        const grd = ctx.createRadialGradient(0, 0, 0, 0, 0, ry)
        grd.addColorStop(0, `rgba(${r},${g},${b},${o})`)
        grd.addColorStop(0.35, `rgba(${r},${g},${b},${o * 0.45})`)
        grd.addColorStop(0.7, `rgba(${r},${g},${b},${o * 0.1})`)
        grd.addColorStop(1, `rgba(${r},${g},${b},0)`)

        ctx.beginPath()
        ctx.arc(0, 0, ry, 0, Math.PI * 2)
        ctx.fillStyle = grd
        ctx.fill()
        ctx.restore()
      }

      const intervalMs = live.noiseSpeed > 0 ? 1000 / live.noiseSpeed : Infinity
      const grainChanged = lastGrainSize !== live.grainSize
      const shouldUpdateNoise =
        !prefersReducedMotion && live.noiseSpeed > 0 && ts - lastNoiseUpdate > intervalMs

      if (cachedPattern === null || grainChanged || shouldUpdateNoise) {
        buildNoise(live.grainSize)
        lastNoiseUpdate = ts
        lastGrainSize = live.grainSize
      }

      if (cachedPattern && live.noiseOpacity > 0) {
        ctx.save()
        ctx.globalAlpha = live.noiseOpacity
        ctx.globalCompositeOperation =
          live.colorTheme === 'playlab-light' ? 'multiply' : 'screen'
        ctx.fillStyle = cachedPattern
        ctx.fillRect(0, 0, width, height)
        ctx.restore()
      }

      if (live.vignetteEnabled && live.vignetteIntensity > 0 && live.colorTheme !== 'playlab-light') {
        const innerR = Math.min(width, height) * 0.18
        const outerR = Math.sqrt(width * width + height * height) * 0.65
        const vgrd = ctx.createRadialGradient(width / 2, height / 2, innerR, width / 2, height / 2, outerR)
        vgrd.addColorStop(0, 'rgba(0,0,0,0)')
        vgrd.addColorStop(1, `rgba(0,0,0,${live.vignetteIntensity})`)
        ctx.fillStyle = vgrd
        ctx.fillRect(0, 0, width, height)
      }
    }

    const resize = () => {
      const w = container.clientWidth
      const h = container.clientHeight
      if (!w || !h) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      width = w
      height = h
      cachedPattern = null
      drawFrame(performance.now())
    }

    const ro = new ResizeObserver(resize)
    ro.observe(container)
    resize()

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry?.isIntersecting ?? true
        if (isVisible && !prefersReducedMotion && !rafId) {
          lastTs = 0
          rafId = requestAnimationFrame(loop)
        }
      },
      { threshold: 0.01 },
    )
    io.observe(container)

    const loop = (ts: number) => {
      if (!isVisible || prefersReducedMotion) {
        rafId = 0
        return
      }
      drawFrame(ts)
      rafId = requestAnimationFrame(loop)
    }

    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(loop)
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      ro.disconnect()
      io.disconnect()
    }
  }, [])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}
      {...props}
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  )
}
