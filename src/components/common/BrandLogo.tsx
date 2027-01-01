import { Link } from 'react-router-dom'
import { useTheme } from '@/contexts/ThemeContext'
import { DARK_LOGO_PATH, LIGHT_LOGO_PATH } from '@/lib/constants'
import { cn } from '@/lib/utils'

export interface BrandLogoProps {
  to?: string | null
  size?: 'sm' | 'md' | 'lg'
  lightSrc?: string
  darkSrc?: string
  alt?: string
  className?: string
  surface?: 'auto' | 'light' | 'dark'
  onClick?: () => void
}

const SIZE_MAP = {
  sm: { frameW: 92, frameH: 48, imgSize: 176 },
  md: { frameW: 110, frameH: 56, imgSize: 210 },
  lg: { frameW: 156, frameH: 80, imgSize: 298 },
}

export function BrandLogo({
  to = '/',
  size = 'md',
  lightSrc = LIGHT_LOGO_PATH,
  darkSrc = DARK_LOGO_PATH,
  alt = 'PlayLab Vibe',
  className,
  surface = 'auto',
  onClick,
}: BrandLogoProps) {
  const { resolvedTheme } = useTheme()
  const effectiveTheme = surface === 'auto' ? resolvedTheme : surface
  const src = effectiveTheme === 'dark' ? darkSrc : lightSrc
  const isSuppliedSquarePng =
    src === LIGHT_LOGO_PATH ||
    src === DARK_LOGO_PATH ||
    src.endsWith('/playlab-vibe-light-bg.png') ||
    src.endsWith('/playlab-vibe-dark-bg.png')

  const dims = SIZE_MAP[size]

  const content = isSuppliedSquarePng ? (
    <span
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-md',
        effectiveTheme === 'dark' ? 'bg-[#000000]' : 'bg-[#FFFFFF]',
        className,
      )}
      style={{ width: dims.frameW, height: dims.frameH }}
    >
      <img
        src={src}
        alt={alt}
        draggable={false}
        style={{
          width: dims.imgSize,
          height: dims.imgSize,
          maxWidth: 'none',
          maxHeight: 'none',
        }}
        className="pointer-events-none block select-none object-contain"
      />
    </span>
  ) : (
    <img
      src={src}
      alt={alt}
      draggable={false}
      style={{ height: dims.frameH }}
      className={cn('block w-auto select-none object-contain', className)}
    />
  )

  if (to === null) return content

  return (
    <Link
      to={to}
      onClick={onClick}
      aria-label={`${alt} — Go to homepage`}
      className="inline-flex shrink-0 items-center rounded-md focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]"
    >
      {content}
    </Link>
  )
}
