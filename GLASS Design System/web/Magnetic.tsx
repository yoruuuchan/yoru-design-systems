import React, { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, type SpringOptions } from 'motion/react'
import { GLASS_PRESS_SQUASH, GLASS_TAP_SPRING } from './optics'

const MAGNETIC_SPRING: SpringOptions = { stiffness: 320, damping: 22, mass: 0.35 }

export interface MagneticProps {
  children: React.ReactNode
  intensity?: number
  range?: number
  squashOnTap?: boolean
  className?: string
}

/**
 * Pointer-magnetic pull + tactile press squash (MIT, adapted from motion-primitives).
 */
export function Magnetic({
  children,
  intensity = 0.42,
  range = 120,
  squashOnTap = true,
  className = '',
}: MagneticProps) {
  const [hovered, setHovered] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, MAGNETIC_SPRING)
  const springY = useSpring(y, MAGNETIC_SPRING)

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!ref.current) return
      const rect = ref.current.getBoundingClientRect()
      const dx = e.clientX - (rect.left + rect.width / 2)
      const dy = e.clientY - (rect.top + rect.height / 2)
      const dist = Math.hypot(dx, dy)
      if (hovered && dist <= range) {
        const w = 1 - dist / range
        x.set(dx * intensity * w)
        y.set(dy * intensity * w)
      } else {
        x.set(0)
        y.set(0)
      }
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [hovered, intensity, range, x, y])

  return (
    <motion.div
      ref={ref}
      className={className}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false)
        x.set(0)
        y.set(0)
      }}
      whileTap={squashOnTap ? GLASS_PRESS_SQUASH : undefined}
      transition={GLASS_TAP_SPRING}
      style={{ x: springX, y: springY }}
    >
      {children}
    </motion.div>
  )
}
