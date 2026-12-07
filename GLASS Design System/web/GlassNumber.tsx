import React from 'react'
import NumberFlow, { type NumberFlowProps } from '@number-flow/react'

/**
 * Apple-style numeric roller enforcing Geist Mono + tabular-nums so glass HUD widths stay rock-steady.
 */
export function GlassNumber({ className = '', ...props }: NumberFlowProps) {
  return (
    <NumberFlow
      className={`glass-num ${className}`}
      transformTiming={{ duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
      spinTiming={{ duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
      {...props}
    />
  )
}
