import React, { useState } from 'react'

import { CONTROL_TOKENS, type GlassTone, useReducedMotion } from './glass-controls'
import { SizedIcon } from './glass-icons'

export interface GlassTabItem {
  value: string
  label: string
  icon?: React.ReactNode
  /** Small count or dot rendered on the icon. */
  badge?: string | number
}

export interface GlassTabBarProps {
  items: readonly GlassTabItem[]
  value: string
  onChange: (value: string) => void
  /** `floating` is the iOS 26 glass capsule; `bar` is the classic edge-to-edge bar. */
  variant?: 'floating' | 'bar'
  tone?: GlassTone
  'aria-label'?: string
  className?: string
  style?: React.CSSProperties
}

/**
 * `<GlassTabBar>` — navigation between top-level sections. The bar itself is the glass (Apple ships
 * the iOS 26 tab bar that way); the tab items stay system: accent tint, label always visible, no
 * second lens inside the bar.
 *
 * ```tsx
 * <GlassTabBar items={items} value={tab} onChange={setTab} variant="floating" aria-label="主导航" />
 * ```
 */
export function GlassTabBar({
  items,
  value,
  onChange,
  variant = 'floating',
  tone = 'dark',
  'aria-label': ariaLabel = '主导航',
  className,
  style,
}: GlassTabBarProps) {
  const tokens = CONTROL_TOKENS[tone]
  const reduce = useReducedMotion()
  const [pressed, setPressed] = useState<string | null>(null)
  const light = tone === 'light'

  const glassBar: React.CSSProperties =
    variant === 'floating'
      ? {
          background: light ? 'rgba(255, 255, 255, 0.62)' : 'rgba(28, 28, 30, 0.55)',
          backdropFilter: 'blur(22px) saturate(180%)',
          WebkitBackdropFilter: 'blur(22px) saturate(180%)',
          border: `1px solid ${light ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.16)'}`,
          boxShadow: light
            ? 'inset 0 1px 0 rgba(255,255,255,0.9), 0 14px 34px rgba(15,23,42,0.22)'
            : 'inset 0 1px 0 rgba(255,255,255,0.16), 0 14px 34px rgba(0,0,0,0.42)',
          borderRadius: 999,
          padding: 6,
          gap: 2,
        }
      : {
          background: light ? 'rgba(249, 249, 249, 0.94)' : 'rgba(22, 22, 24, 0.94)',
          backdropFilter: 'blur(22px) saturate(180%)',
          WebkitBackdropFilter: 'blur(22px) saturate(180%)',
          borderTop: `1px solid ${tokens.separator}`,
          width: '100%',
          paddingTop: 6,
          paddingBottom: 6,
          gap: 0,
        }

  return (
    <nav
      aria-label={ariaLabel}
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'stretch',
        ...glassBar,
        ...style,
      }}
    >
      {items.map((item) => {
        const active = item.value === value
        const isPressed = pressed === item.value
        const column = variant === 'bar'

        return (
          <button
            key={item.value}
            type="button"
            aria-current={active ? 'page' : undefined}
            onClick={() => onChange(item.value)}
            onPointerDown={() => setPressed(item.value)}
            onPointerUp={() => setPressed(null)}
            onPointerLeave={() => setPressed((current) => (current === item.value ? null : current))}
            onPointerCancel={() => setPressed(null)}
            style={{
              position: 'relative',
              display: 'inline-flex',
              flexDirection: column ? 'column' : 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: column ? 2 : 6,
              flex: column ? 1 : 'none',
              minWidth: column ? 0 : 64,
              minHeight: 44,
              padding: column ? '2px 6px' : '13px 16px',
              border: 'none',
              borderRadius: 999,
              cursor: 'pointer',
              background: active && !column ? (light ? 'rgba(0, 122, 255, 0.12)' : 'rgba(10, 132, 255, 0.2)') : 'transparent',
              color: active ? tokens.tint : tokens.secondary,
              transform: `scale(${isPressed && !reduce ? 0.96 : 1})`,
              transition: reduce ? 'none' : 'transform 140ms cubic-bezier(0.2, 0.8, 0.2, 1), color 160ms, background-color 160ms',
              WebkitTapHighlightColor: 'transparent',
            }}
          >
            {item.icon && (
              <span style={{ position: 'relative', display: 'inline-flex' }}>
                <SizedIcon size={column ? 24 : 18}>{item.icon}</SizedIcon>
                {item.badge !== undefined && (
                  <span
                    style={{
                      position: 'absolute',
                      top: column ? -4 : -6,
                      right: column ? -8 : -4,
                      minWidth: 15,
                      height: 15,
                      padding: '0 4px',
                      borderRadius: 999,
                      background: '#FF3B30',
                      color: '#fff',
                      fontSize: 9,
                      fontWeight: 600,
                      lineHeight: '15px',
                      textAlign: 'center',
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </span>
            )}
            <span
              style={{
                fontSize: column ? 10 : 12,
                fontWeight: active ? 600 : 500,
                whiteSpace: 'nowrap',
              }}
            >
              {item.label}
            </span>
          </button>
        )
      })}
    </nav>
  )
}

export default GlassTabBar
