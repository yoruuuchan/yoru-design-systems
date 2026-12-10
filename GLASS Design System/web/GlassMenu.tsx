import React, { useEffect, useRef, useState } from 'react'

import { CONTROL_TOKENS, type GlassTone, useReducedMotion } from './glass-controls'
import { SizedIcon } from './glass-icons'

export interface GlassMenuItem {
  id: string
  label: string
  icon?: React.ReactNode
  disabled?: boolean
  /** Shows a checkmark on the leading edge; use for state-like items, not actions. */
  checked?: boolean
  destructive?: boolean
  separatorBefore?: boolean
}

export interface GlassMenuProps {
  /** Any element; the menu clones it to add the click handler and aria attributes. */
  trigger: React.ReactElement
  items: readonly GlassMenuItem[]
  onSelect: (id: string) => void
  placement?: 'bottom-start' | 'bottom-end'
  tone?: GlassTone
  /** Move focus to the first item on open. Set false for a menu shown as a still. */
  focusOnOpen?: boolean
  'aria-label'?: string
  className?: string
  style?: React.CSSProperties
}

/**
 * `<GlassMenu>` — a glass command menu. The panel is glass (Apple ships menus that way); the items
 * on it stay system rows with a tint, a checkmark, or a destructive colour.
 *
 * ```tsx
 * <GlassMenu
 *   trigger={<GlassButton variant="plain">更多</GlassButton>}
 *   items={[{ id: 'rename', label: '重命名' }, { id: 'delete', label: '删除', destructive: true }]}
 *   onSelect={handleSelect}
 * />
 * ```
 */
export function GlassMenu({
  trigger,
  items,
  onSelect,
  placement = 'bottom-start',
  tone = 'dark',
  focusOnOpen = true,
  'aria-label': ariaLabel = '菜单',
  className,
  style,
}: GlassMenuProps) {
  const tokens = CONTROL_TOKENS[tone]
  const light = tone === 'light'
  const reduce = useReducedMotion()
  const wrapRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)

  const enabled = items.map((item, index) => (item.disabled ? -1 : index)).filter((index) => index >= 0)

  useEffect(() => {
    if (!open) return
    const first = enabled[0] ?? 0
    setActive(first)
    if (!focusOnOpen) {
      setActive(-1)
      return
    }
    const frame = requestAnimationFrame(() => itemRefs.current[first]?.focus())
    return () => cancelAnimationFrame(frame)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  const close = (refocus = true) => {
    setOpen(false)
    if (refocus) {
      const triggerEl = wrapRef.current?.querySelector<HTMLElement>('button, [role="button"], a')
      triggerEl?.focus()
    }
  }

  const move = (direction: 1 | -1) => {
    if (!enabled.length) return
    const at = enabled.indexOf(active)
    const next = enabled[(at + direction + enabled.length) % enabled.length]
    setActive(next)
    itemRefs.current[next]?.focus()
  }

  const clonedTrigger = React.cloneElement(trigger as React.ReactElement<Record<string, unknown>>, {
    'aria-haspopup': 'menu',
    'aria-expanded': open,
    onClick: (event: React.MouseEvent) => {
      ;(trigger.props as { onClick?: (event: React.MouseEvent) => void }).onClick?.(event)
      setOpen((value) => !value)
    },
    onKeyDown: (event: React.KeyboardEvent) => {
      ;(trigger.props as { onKeyDown?: (event: React.KeyboardEvent) => void }).onKeyDown?.(event)
      if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        setOpen(true)
      }
    },
  })

  return (
    <div ref={wrapRef} className={className} style={{ position: 'relative', display: 'inline-block', ...style }}>
      {clonedTrigger}

      <div
        role="menu"
        aria-label={ariaLabel}
        aria-hidden={!open}
        style={{
          position: 'absolute',
          top: 'calc(100% + 8px)',
          ...(placement === 'bottom-start' ? { left: 0 } : { right: 0 }),
          minWidth: 220,
          maxWidth: 300,
          padding: 6,
          borderRadius: 14,
          background: light ? 'rgba(255, 255, 255, 0.8)' : 'rgba(32, 34, 40, 0.68)',
          backdropFilter: 'blur(24px) saturate(180%)',
          WebkitBackdropFilter: 'blur(24px) saturate(180%)',
          border: `1px solid ${light ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.16)'}`,
          boxShadow: light
            ? 'inset 0 1px 0 rgba(255,255,255,0.9), 0 18px 40px rgba(15,23,42,0.24)'
            : 'inset 0 1px 0 rgba(255,255,255,0.14), 0 18px 40px rgba(0,0,0,0.5)',
          opacity: open ? 1 : 0,
          transform: open || reduce ? 'scale(1)' : 'scale(0.96)',
          transformOrigin: placement === 'bottom-start' ? 'top left' : 'top right',
          visibility: open ? 'visible' : 'hidden',
          pointerEvents: open ? 'auto' : 'none',
          transition: reduce ? 'none' : 'opacity 140ms cubic-bezier(0.2, 0.8, 0.2, 1), transform 140ms cubic-bezier(0.2, 0.8, 0.2, 1)',
          zIndex: 60,
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            close()
          } else if (event.key === 'ArrowDown') {
            event.preventDefault()
            move(1)
          } else if (event.key === 'ArrowUp') {
            event.preventDefault()
            move(-1)
          }
        }}
      >
        {items.map((item, index) => (
          <React.Fragment key={item.id}>
            {item.separatorBefore && (
              <div
                aria-hidden
                style={{ height: 1, margin: '4px 8px', background: light ? 'rgba(60,60,67,0.14)' : 'rgba(255,255,255,0.12)' }}
              />
            )}
            <button
              ref={(element) => {
                itemRefs.current[index] = element
              }}
              type="button"
              role="menuitem"
              aria-disabled={item.disabled || undefined}
              tabIndex={-1}
              disabled={item.disabled}
              onClick={() => {
                if (item.disabled) return
                onSelect(item.id)
                close()
              }}
              onFocus={() => setActive(index)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                width: '100%',
                height: 44,
                padding: '0 10px',
                border: 'none',
                borderRadius: 8,
                background: active === index && !item.disabled ? (light ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.1)') : 'transparent',
                color: item.destructive ? tokens.danger : tokens.ink,
                fontSize: 15,
                textAlign: 'left',
                cursor: item.disabled ? 'not-allowed' : 'pointer',
                opacity: item.disabled ? 0.38 : 1,
                outline: 'none',
                transition: 'background-color 120ms',
              }}
            >
              <span
                aria-hidden
                style={{ width: 16, flex: 'none', display: 'inline-flex', justifyContent: 'center', opacity: item.checked ? 1 : 0 }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              {item.icon && <SizedIcon size={18}>{item.icon}</SizedIcon>}
              <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {item.label}
              </span>
            </button>
          </React.Fragment>
        ))}
      </div>
    </div>
  )
}

export default GlassMenu
