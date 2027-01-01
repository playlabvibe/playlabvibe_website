/**
 * React Bits-inspired subtle Magnetic interaction wrapper
 */
import * as React from 'react'
import { motion, useReducedMotion } from 'framer-motion'

export function Magnetic({
  children,
  strength = 0.16,
  className,
}: {
  children: React.ReactNode
  strength?: number
  className?: string
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [pos, setPos] = React.useState({ x: 0, y: 0 })
  const prefersReduced = useReducedMotion()

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const x = (e.clientX - (rect.left + rect.width / 2)) * strength
    const y = (e.clientY - (rect.top + rect.height / 2)) * strength
    setPos({ x, y })
  }

  const handleLeave = () => setPos({ x: 0, y: 0 })

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      animate={{ x: pos.x, y: pos.y }}
      transition={{ type: 'spring', stiffness: 260, damping: 20, mass: 0.4 }}
      className={className}
      style={{ display: 'inline-block' }}
    >
      {children}
    </motion.div>
  )
}
