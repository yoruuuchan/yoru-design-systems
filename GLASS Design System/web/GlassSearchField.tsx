import React, { useEffect, useId, useRef, useState } from 'react'

import { CONTROL_TOKENS, focusRing, focusedByKeyboard, useSyncedState, type GlassTone } from './glass-controls'

export interface GlassSearchFieldProps {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onSubmit?: (value: string) => void
  onCancel?: () => void
  placeholder?: string
  tone?: GlassTone
  /** Show the iOS Cancel button while the field is focused or has text. */
  showCancel?: boolean
  autoFocus?: boolean
  name?: string
  'aria-label'?: string
  className?: string
  style?: React.CSSProperties
}

function SearchGlyph({ color }: { color: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="11" cy="11" r="6.5" stroke={color} strokeWidth="2" />
      <path d="M16 16l4.5 4.5" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function ClearGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}

/**
 * `<GlassSearchField>` — an iOS search field. The field itself is the system's neutral fill, not
 * glass: it may sit on a glass toolbar, and that is where the glass belongs.
 *
 * ```tsx
 * <GlassSearchField value={q} onValueChange={setQ} placeholder="搜索照片、地点" onSubmit={run} />
 * ```
 */
export function GlassSearchField({
  value,
  defaultValue = '',
  onValueChange,
  onSubmit,
  onCancel,
  placeholder = '搜索',
  tone = 'dark',
  showCancel = false,
  autoFocus = false,
  name,
  'aria-label': ariaLabel,
  className,
  style,
}: GlassSearchFieldProps) {
  const tokens = CONTROL_TOKENS[tone]
  const light = tone === 'light'
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)

  const [query, setQuery] = useSyncedState(value ?? defaultValue, onValueChange)
  const [focused, setFocused] = useState(false)
  const [ringVisible, setRingVisible] = useState(false)

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus()
  }, [autoFocus])

  const active = focused || query.length > 0

  return (
    <div
      className={className}
      style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', ...style }}
    >
      <div style={{ position: 'relative', flex: 1, minWidth: 0 }}>
        <span
          aria-hidden
          style={{
            position: 'absolute',
            left: 10,
            top: '50%',
            transform: 'translateY(-50%)',
            display: 'inline-flex',
            opacity: 0.55,
          }}
        >
          <SearchGlyph color={tokens.ink} />
        </span>

        <input
          ref={inputRef}
          id={inputId}
          type="text"
          role="searchbox"
          inputMode="search"
          enterKeyHint="search"
          name={name}
          value={query}
          placeholder={placeholder}
          aria-label={ariaLabel ?? placeholder}
          autoComplete="off"
          spellCheck={false}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={(event) => {
            setFocused(true)
            setRingVisible(focusedByKeyboard(event.currentTarget))
          }}
          onBlur={() => {
            setFocused(false)
            setRingVisible(false)
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.preventDefault()
              if (query) setQuery('')
              else onCancel?.()
              return
            }
            if (event.key === 'Enter') onSubmit?.(query)
          }}
          style={{
            width: '100%',
            height: 36,
            boxSizing: 'border-box',
            borderRadius: 10,
            border: `1px solid ${light ? 'rgba(255,255,255,0.56)' : 'rgba(255,255,255,0.24)'}`,
            background: light ? 'rgba(255, 255, 255, 0.34)' : 'rgba(10, 15, 30, 0.16)',
            backdropFilter: 'saturate(118%) contrast(1.06)',
            WebkitBackdropFilter: 'saturate(118%) contrast(1.06)',
            boxShadow: light
              ? 'inset 0 1px 0 rgba(255,255,255,0.94), inset 0 -1px 0 rgba(15,23,42,0.10)'
              : 'inset 0 1px 0 rgba(255,255,255,0.55), inset 0 -1px 0 rgba(0,0,0,0.28)',
            color: tokens.ink,
            fontSize: 15,
            padding: `0 ${query ? 34 : 12}px 0 32px`,
            outline: 'none',
            transition: 'background-color 160ms, border-color 160ms',
            ...focusRing(tone, ringVisible),
          }}
        />

        <button
          type="button"
          aria-label="清除搜索"
          tabIndex={query ? 0 : -1}
          onClick={() => {
            setQuery('')
            inputRef.current?.focus()
          }}
          style={{
            position: 'absolute',
            right: 6,
            top: '50%',
            transform: 'translateY(-50%)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 22,
            height: 22,
            borderRadius: 999,
            border: 'none',
            padding: 0,
            background: light ? 'rgba(60,60,67,0.28)' : 'rgba(235,235,245,0.3)',
            color: light ? '#FFFFFF' : '#1C1C1E',
            cursor: 'pointer',
            opacity: query ? 1 : 0,
            pointerEvents: query ? 'auto' : 'none',
            transition: 'opacity 140ms',
          }}
        >
          <ClearGlyph />
        </button>
      </div>

      {showCancel && active && (
        <button
          type="button"
          onClick={() => {
            setQuery('')
            inputRef.current?.blur()
            onCancel?.()
          }}
          style={{
            flex: 'none',
            border: 'none',
            background: 'transparent',
            color: tokens.tint,
            fontSize: 15,
            fontWeight: 500,
            cursor: 'pointer',
            padding: '0 2px',
          }}
        >
          取消
        </button>
      )}
    </div>
  )
}

export default GlassSearchField
