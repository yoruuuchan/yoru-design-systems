import React, { useState } from 'react'

import { CONTROL_TOKENS, focusRing, focusedByKeyboard, type GlassTone, useReducedMotion } from './glass-controls'
import { SizedIcon } from './glass-icons'

export type GlassButtonVariant = 'tinted' | 'filled' | 'plain' | 'destructive'

export interface GlassButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  children?: React.ReactNode
  variant?: GlassButtonVariant
  size?: 'sm' | 'md' | 'lg'
  icon?: React.ReactNode
  tone?: GlassTone
  /** Stretch the label horizontally while pressed, like a glass button. Default true. */
  squash?: boolean
}

const SIZES = {
  sm: { height: 30, padding: '0 12px', font: 13, gap: 5, icon: 14 },
  md: { height: 36, padding: '0 16px', font: 15, gap: 6, icon: 16 },
  lg: { height: 46, padding: '0 20px', font: 17, gap: 8, icon: 18 },
} as const

/**
 * `<GlassButton>` — a system button, not a glass one. Apple's four roles map to variants, and the
 * press state is the GLASS squash (scaleX 1.07 / scaleY 0.91) rather than another material.
 *
 * ```tsx
 * <GlassButton variant="filled" onClick={save}>完成</GlassButton>
 * <GlassButton variant="plain" icon={<Share />}>分享</GlassButton>
 * ```
 */
export function GlassButton({
  children,
  variant = 'tinted',
  size = 'md',
  icon,
  tone = 'dark',
  squash = true,
  disabled = false,
  className,
  style,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  onKeyDown,
  onKeyUp,
  ...rest
}: GlassButtonProps) {
  const tokens = CONTROL_TOKENS[tone]
  const spec = SIZES[size]
  const reduce = useReducedMotion()
  const [pressed, setPressed] = useState(false)
  const [focused, setFocused] = useState(false)

  const palette: Record<GlassButtonVariant, { background: string; color: string; border: string }> = {
    filled: { background: tokens.tint, color: '#FFFFFF', border: '1px solid transparent' },
    tinted: {
      background: tone === 'light' ? 'rgba(0, 122, 255, 0.12)' : 'rgba(10, 132, 255, 0.22)',
      color: tokens.tint,
      border: '1px solid transparent',
    },
    plain: { background: 'transparent', color: tokens.tint, border: '1px solid transparent' },
    destructive: {
      background: tone === 'light' ? 'rgba(255, 59, 48, 0.14)' : 'rgba(255, 69, 58, 0.2)',
      color: tokens.danger,
      border: '1px solid transparent',
    },
  }

  return (
    <button
      type="button"
      disabled={disabled}
      className={className}
      {...rest}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        // 44 pt hit target; the visible pill inside is shorter (30/36/46).
        height: 44,
        minWidth: 44,
        padding: 0,
        border: 'none',
        background: 'transparent',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.4 : 1,
        WebkitTapHighlightColor: 'transparent',
        ...style,
      }}
      onPointerDown={(event) => {
        if (!disabled) setPressed(true)
        onPointerDown?.(event)
      }}
      onPointerUp={(event) => {
        setPressed(false)
        onPointerUp?.(event)
      }}
      onPointerCancel={(event) => {
        setPressed(false)
        onPointerCancel?.(event)
      }}
      onPointerLeave={() => setPressed(false)}
      onFocus={(event) => setFocused(focusedByKeyboard(event.currentTarget))}
      onBlur={() => setFocused(false)}
      onKeyDown={(event) => {
        if (event.key === ' ' || event.key === 'Enter') setPressed(true)
        onKeyDown?.(event)
      }}
      onKeyUp={(event) => {
        setPressed(false)
        onKeyUp?.(event)
      }}
    >
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: spec.gap,
          height: spec.height,
          padding: spec.padding,
          borderRadius: 999,
          border: palette[variant].border,
          background: palette[variant].background,
          color: palette[variant].color,
          fontSize: spec.font,
          fontWeight: 600,
          whiteSpace: 'nowrap',
          // Reduced motion: no squash, but the press must still be visible.
          opacity: pressed && reduce ? 0.82 : 1,
          transform: pressed && squash && !reduce ? 'scaleX(1.07) scaleY(0.91)' : 'scale(1)',
          transition: reduce ? 'none' : 'transform 160ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 160ms',
          ...focusRing(tone, focused),
        }}
      >
        {icon && <SizedIcon size={spec.icon}>{icon}</SizedIcon>}
        {children}
      </span>
    </button>
  )
}

export default GlassButton
