import React, { useId, useMemo } from 'react'
import { AnimatePresence, motion, type Transition } from 'motion/react'
import { GLASS_SPRING } from './optics'

export interface TextMorphProps {
  children: string
  as?: React.ElementType
  className?: string
  transition?: Transition
}

/**
 * Character-level layoutId spring morphing (MIT, adapted from motion-primitives).
 */
export function TextMorph({
  children,
  as: Component = 'span',
  className = '',
  transition = GLASS_SPRING,
}: TextMorphProps) {
  const uid = useId()
  const chars = useMemo(() => {
    const seen: Record<string, number> = {}
    return children.split('').map((ch) => {
      const key = ch.toLowerCase()
      seen[key] = (seen[key] || 0) + 1
      return { id: `${uid}-${key}-${seen[key]}`, label: ch === ' ' ? '\u00A0' : ch }
    })
  }, [children, uid])

  return (
    <Component className={className} aria-label={children}>
      <AnimatePresence mode="popLayout" initial={false}>
        {chars.map((c) => (
          <motion.span
            key={c.id}
            layoutId={c.id}
            className="inline-block"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={transition}
          >
            {c.label}
          </motion.span>
        ))}
      </AnimatePresence>
    </Component>
  )
}
