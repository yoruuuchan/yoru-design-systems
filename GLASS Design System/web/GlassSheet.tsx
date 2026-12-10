import React from 'react'
import { Drawer } from 'vaul'

export interface GlassSheetProps {
  trigger: React.ReactNode
  title: string
  description?: string
  /**
   * Detents as fractions of the viewport. Pass `null` for a single-detent sheet that hugs its
   * content — the right choice for a short info panel. Snap mode sizes the drawer to the tallest
   * detent, so a short panel would leave a large empty area.
   */
  snapPoints?: (number | string)[] | null
  children: React.ReactNode
}

/**
 * Bottom sheet on Vaul. The surface is the GLASS `veil` tier drawn inline, so the component does not
 * depend on a stylesheet being loaded by the host app.
 */
export function GlassSheet({
  trigger,
  title,
  description,
  snapPoints = [0.34, 0.68, 0.92],
  children,
}: GlassSheetProps) {
  const snapping = Array.isArray(snapPoints) && snapPoints.length > 0
  const [snap, setSnap] = React.useState<number | string | null>(snapping ? snapPoints![0] : null)

  return (
    <Drawer.Root
      {...(snapping
        ? { snapPoints: snapPoints as (number | string)[], activeSnapPoint: snap, setActiveSnapPoint: setSnap }
        : {})}
    >
      <Drawer.Trigger asChild>{trigger}</Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Overlay
          className="fixed inset-0 z-50"
          style={{ background: 'rgba(0, 0, 0, 0.46)' }}
        />
        <Drawer.Content
          className="outline-none"
          style={{
            position: 'fixed',
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 50,
            margin: '0 auto',
            display: 'flex',
            flexDirection: 'column',
            height: snapping ? '92vh' : 'auto',
            maxHeight: '92vh',
            maxWidth: 560,
            padding: 20,
            borderTopLeftRadius: 30,
            borderTopRightRadius: 30,
            background: 'rgba(10, 13, 22, 0.92)',
            backdropFilter: 'blur(26px) saturate(150%)',
            WebkitBackdropFilter: 'blur(26px) saturate(150%)',
            borderTop: '1px solid rgba(255, 255, 255, 0.14)',
            boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 -24px 60px rgba(0, 0, 0, 0.5)',
            color: '#F2F2F7',
          }}
        >
          <div
            style={{
              width: 48,
              height: 6,
              borderRadius: 3,
              background: 'rgba(255,255,255,0.45)',
              margin: '0 auto 16px',
              flex: 'none',
            }}
          />
          <Drawer.Title style={{ fontSize: 16, fontWeight: 600, margin: 0 }}>{title}</Drawer.Title>
          {description && (
            <Drawer.Description style={{ marginTop: 4, fontSize: 12, opacity: 0.8 }}>
              {description}
            </Drawer.Description>
          )}
          <div style={{ marginTop: 16, overflowY: 'auto', flex: 1 }}>{children}</div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}

export default GlassSheet
