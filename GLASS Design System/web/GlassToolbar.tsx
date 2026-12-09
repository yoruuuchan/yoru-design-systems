import React from 'react'

import { CONTROL_TOKENS, focusRing, type GlassTone, useReducedMotion } from './glass-controls'
import { SizedIcon } from './glass-icons'

export type GlassToolbarButtonVariant = 'plain' | 'prominent' | 'destructive'

export interface GlassToolbarButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icon?: React.ReactNode
  /** Visible text; omit for an icon-only button and pass `aria-label` instead. */
  children?: React.ReactNode
  variant?: GlassToolbarButtonVariant
  tone?: GlassTone
}

/**
 * A toolbar item. The bar may be glass, the item never is: it is either a plain tinted glyph, a
 * prominent filled action, or a destructive one.
 */
export function GlassToolbarButton({
  icon,
  children,
  variant = 'plain',
  tone = 'dark',
  disabled = false,
  className,
  style,
  ...rest
}: GlassToolbarButtonProps) {
  const tokens = CONTROL_TOKENS[tone]
  const reduce = useReducedMotion()
  const [focused, setFocused] = React.useState(false)
  const [pressed, setPressed] = React.useState(false)

  const palette =
    variant === 'prominent'
      ? { background: tokens.tint, color: '#FFFFFF' }
      : variant === 'destructive'
        ? { background: 'transparent', color: tokens.danger }
        : { background: 'transparent', color: tokens.tint }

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
        // 44 pt hit target; the visible pill is 36.
        height: 44,
        minWidth: children ? 44 : 44,
        padding: 0,
        border: 'none',
        background: 'transparent',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.4 : 1,
        WebkitTapHighlightColor: 'transparent',
        ...style,
      }}
      onFocus={(event) => setFocused(event.currentTarget.matches(':focus-visible'))}
      onBlur={() => setFocused(false)}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      onPointerCancel={() => setPressed(false)}
    >
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          minWidth: children ? 0 : 36,
          height: 36,
          padding: children ? '0 12px' : 0,
          borderRadius: 999,
          background: palette.background,
          color: palette.color,
          fontSize: 15,
          fontWeight: 600,
          whiteSpace: 'nowrap',
          opacity: pressed ? 0.72 : 1,
          transition: reduce ? 'none' : 'opacity 120ms, background-color 160ms',
          ...focusRing(tone, focused),
        }}
      >
        {icon && <SizedIcon size={20}>{icon}</SizedIcon>}
        {children}
      </span>
    </button>
  )
}

export interface GlassToolbarProps {
  title?: React.ReactNode
  leading?: React.ReactNode
  trailing?: React.ReactNode
  tone?: GlassTone
  /** `glass` floats over content; `solid` is the opaque bar. */
  variant?: 'glass' | 'solid'
  'aria-label'?: string
  className?: string
  style?: React.CSSProperties
}

/**
 * `<GlassToolbar>` — the glass container for navigation and actions. Leading holds back/navigation,
 * the title sits in the middle, trailing holds the one prominent action.
 *
 * ```tsx
 * <GlassToolbar
 *   title="照片"
 *   leading={<GlassToolbarButton icon={<ChevronLeft />} aria-label="返回" />}
 *   trailing={<GlassToolbarButton variant="prominent">完成</GlassToolbarButton>}
 * />
 * ```
 */
export function GlassToolbar({
  title,
  leading,
  trailing,
  tone = 'dark',
  variant = 'glass',
  'aria-label': ariaLabel = '工具栏',
  className,
  style,
}: GlassToolbarProps) {
  const tokens = CONTROL_TOKENS[tone]
  const light = tone === 'light'

  const surface: React.CSSProperties =
    variant === 'glass'
      ? {
          background: light ? 'rgba(255, 255, 255, 0.72)' : 'rgba(22, 24, 30, 0.5)',
          backdropFilter: 'blur(24px) saturate(180%)',
          WebkitBackdropFilter: 'blur(22px) saturate(180%)',
          borderBottom: `1px solid ${light ? 'rgba(60, 60, 67, 0.16)' : 'rgba(255,255,255,0.12)'}`,
          boxShadow: light
            ? 'inset 0 1px 0 rgba(255,255,255,0.85)'
            : 'inset 0 1px 0 rgba(255,255,255,0.1)',
        }
      : {
          background: light ? 'rgba(249, 249, 249, 0.96)' : 'rgba(22, 22, 24, 0.96)',
          borderBottom: `1px solid ${tokens.separator}`,
        }

  return (
    <div
      role="toolbar"
      aria-label={ariaLabel}
      className={className}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        height: 52,
        padding: '0 8px',
        color: tokens.ink,
        ...surface,
        ...style,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, flex: 'none' }}>{leading}</div>
      <div
        style={{
          flex: 1,
          minWidth: 0,
          textAlign: 'center',
          fontSize: 16,
          fontWeight: 600,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {title}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, flex: 'none' }}>{trailing}</div>
    </div>
  )
}

export default GlassToolbar
