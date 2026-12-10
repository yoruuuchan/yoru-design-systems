import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { GlassSurface } from './GlassSurface'
import { createLinearSpringCurve } from './glass-physics'
import { useGlassCapabilities } from './glass-capabilities'
import type { GlassTheme, GlassTier } from './optics'

export type PopupMorphology = 'stretch' | 'morph' | 'grow'

export interface GlassMorphPopupProps {
  trigger: React.ReactNode
  children: React.ReactNode
  morphology?: PopupMorphology
  placement?: 'bottom' | 'top'
  align?: 'start' | 'center' | 'end'
  tier?: GlassTier
  theme?: GlassTheme
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (next: boolean) => void
  triggerClassName?: string
  panelClassName?: string
}

/**
 * Decoupled React 19 glass popup unifying bilalgursen/liquid-glass's three growth styles:
 * - 'stretch': swells away from trigger along a neck that snaps to rest
 * - 'morph': unfolds seamlessly around/over the anchor origin with content reveal
 * - 'grow': pours smoothly from the trigger corner edge along the placement vector
 *
 * Uses standard Web Animations API (`linear()` spring curves) so zero `@ui-sdk` or CSS
 * `@property` dependency is required and mobile WebViews remain flicker-free.
 */
export function GlassMorphPopup({
  trigger,
  children,
  morphology = 'morph',
  placement = 'bottom',
  align = 'center',
  tier = 'veil',
  theme = 'nocturne',
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  triggerClassName = '',
  panelClassName = '',
}: GlassMorphPopupProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen)
  const isOpen = controlledOpen !== undefined ? controlledOpen : uncontrolledOpen
  const [mounted, setMounted] = useState(isOpen)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const panelRef = useRef<HTMLDivElement | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const popupId = useId()
  const caps = useGlassCapabilities()

  const setOpen = (next: boolean) => {
    if (controlledOpen === undefined) setUncontrolledOpen(next)
    onOpenChange?.(next)
  }

  useEffect(() => {
    if (isOpen) setMounted(true)
  }, [isOpen])

  // Escape & outside-pointer dismissal without mutating global body styles.
  useEffect(() => {
    if (!isOpen) return
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen])

  useLayoutEffect(() => {
    const panel = panelRef.current
    if (!panel || !mounted) return

    if (caps.reducedMotion) {
      if (!isOpen) setMounted(false)
      return
    }

    const dir = placement === 'top' ? -1 : 1
    const originY = placement === 'top' ? 'bottom' : 'top'
    const originX = align === 'start' ? 'left' : align === 'end' ? 'right' : 'center'
    panel.style.transformOrigin = `${originX} ${originY}`

    const enterSpring =
      morphology === 'stretch'
        ? createLinearSpringCurve(0.28, 0.38)
        : morphology === 'grow'
          ? createLinearSpringCurve(0.18, 0.34)
          : createLinearSpringCurve(0.22, 0.36)

    const keyframesEnter: Record<PopupMorphology, Keyframe[]> = {
      stretch: [
        { opacity: 0, transform: `translate3d(0, ${-dir * 10}px, 0) scale(0.84, 0.45)`, filter: 'blur(4px)' },
        { opacity: 1, transform: `translate3d(0, ${dir * 3}px, 0) scale(0.98, 1.04)`, offset: 0.62 },
        { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1, 1)', filter: 'blur(0px)' },
      ],
      morph: [
        { opacity: 0, transform: `translate3d(0, ${-dir * 18}px, 0) scale(0.72, 0.62)`, filter: 'blur(6px)' },
        { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1, 1)', filter: 'blur(0px)' },
      ],
      grow: [
        { opacity: 0, transform: 'scale(0.55, 0.35)', filter: 'blur(4px)' },
        { opacity: 1, transform: 'scale(1, 1)', filter: 'blur(0px)' },
      ],
    }

    if (isOpen) {
      const anim = panel.animate(keyframesEnter[morphology], {
        duration: enterSpring.durationMs,
        easing: enterSpring.easing,
        fill: 'both',
      })
      return () => anim.cancel()
    } else {
      const anim = panel.animate(
        [
          { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1, 1)' },
          {
            opacity: 0,
            transform:
              morphology === 'grow'
                ? 'scale(0.62, 0.42)'
                : `translate3d(0, ${-dir * 10}px, 0) scale(0.88, 0.78)`,
          },
        ],
        { duration: 190, easing: 'cubic-bezier(0.32, 0.72, 0, 1)', fill: 'both' },
      )
      anim.onfinish = () => setMounted(false)
      return () => anim.cancel()
    }
  }, [isOpen, mounted, morphology, placement, align, caps.reducedMotion])

  const alignClass =
    align === 'start' ? 'left-0' : align === 'end' ? 'right-0' : 'left-1/2 -translate-x-1/2'
  const sideClass = placement === 'top' ? 'bottom-full mb-2.5' : 'top-full mt-2.5'

  return (
    <div ref={rootRef} className="relative inline-block">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={popupId}
        aria-haspopup="dialog"
        onClick={() => setOpen(!isOpen)}
        className={`relative cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF] ${triggerClassName}`}
      >
        <GlassSurface
          tier="dew"
          theme={theme}
          swell
          pull
          className="inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-medium"
        >
          {trigger}
        </GlassSurface>
      </button>

      {mounted && (
        <div
          id={popupId}
          ref={panelRef}
          role="dialog"
          className={`absolute z-40 min-w-[230px] ${sideClass} ${alignClass} ${panelClassName}`}
        >
          <GlassSurface
            tier={tier}
            theme={theme}
            swell={false}
            slack={24}
            className="rounded-3xl p-3 shadow-2xl"
          >
            {children}
          </GlassSurface>
        </div>
      )}
    </div>
  )
}
