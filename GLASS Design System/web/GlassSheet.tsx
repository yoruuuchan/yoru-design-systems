import React from 'react'
import { Drawer } from 'vaul'

export interface GlassSheetProps {
  trigger: React.ReactNode
  title: string
  description?: string
  snapPoints?: (number | string)[]
  children: React.ReactNode
}

/**
 * Multi-snap mobile bottom sheet using the GLASS `veil` legibility guardrail
 * so dense controls remain crisp while keeping optical edge highlights.
 */
export function GlassSheet({
  trigger,
  title,
  description,
  snapPoints = [0.34, 0.68, 0.92],
  children,
}: GlassSheetProps) {
  const [snap, setSnap] = React.useState<number | string | null>(snapPoints[0])

  return (
    <Drawer.Root snapPoints={snapPoints} activeSnapPoint={snap} setActiveSnapPoint={setSnap}>
      <Drawer.Trigger asChild>{trigger}</Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-black/38" />
        <Drawer.Content className="glass-veil fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[92vh] max-w-xl flex-col rounded-t-[30px] p-5 outline-none">
          <div className="mx-auto mb-4 h-1.5 w-12 shrink-0 rounded-full bg-white/45" />
          <Drawer.Title className="text-base font-semibold">{title}</Drawer.Title>
          {description && <Drawer.Description className="mt-1 text-xs opacity-80">{description}</Drawer.Description>}
          <div className="mt-4 overflow-y-auto">{children}</div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
