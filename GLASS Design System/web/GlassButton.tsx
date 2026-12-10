import React, { useState } from 'react'

import { CONTROL_TOKENS, focusRing, focusedByKeyboard, type GlassTone, useReducedMotion } from './glass-controls'
import { glassSurface, stateTint } from './glass-surfaces'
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

  const theme = tone === 'light' ? 'daylight' : 'nocturne'
  const lens = glassSurface('dew', theme)
  const palette: Record<GlassButtonVariant, { surface: React.CSSProperties; color: string }> = {
    filled: { surface: { ...lens, background: stateTint('accent', theme) }, color: tokens.ink },
    tinted: { surface: lens, color: tokens.tint },
    plain: { surface: { background: 'transparent', border: '1px solid transparent' }, color: tokens.tint },
    destructive: { surface: { ...lens, background: stateTint('danger', theme) }, color: tokens.danger },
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
          ...palette[variant].surface,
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
