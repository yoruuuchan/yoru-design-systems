import React, { useEffect, useRef } from 'react'

/**
 * Normalises an icon to an exact square.
 *
 * Icon sets (Lucide, most SVGs) render at their own intrinsic size, so dropping a 24px glyph into a
 * 16px slot makes it overflow and sit low. This wrapper asks for a specific size and then pins the
 * rendered `<svg>` to it, which keeps the icon centred against the label.
 */
export function SizedIcon({ size, children }: { size: number; children: React.ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const svg = ref.current?.querySelector('svg')
    if (!svg) return
    svg.setAttribute('width', String(size))
    svg.setAttribute('height', String(size))
    svg.style.display = 'block'
    svg.style.width = `${size}px`
    svg.style.height = `${size}px`
  }, [size, children])

  return (
    <span
      ref={ref}
      aria-hidden
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        lineHeight: 0,
        flex: 'none',
      }}
    >
      {children}
    </span>
  )
}
