import * as React from 'react';

export interface GrainOverlayProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Optional custom texture. Defaults to the grain in tokens/effects.css. */
  src?: string;
  /** 0..1. Default 0.18 (follows --grain-opacity under nightpool). */
  opacity?: number;
  /** Default 'multiply' — overlays grain as if the paper were already grainy. */
  blendMode?: React.CSSProperties['mixBlendMode'];
}

/** Absolutely-positioned grain layer. Place inside a position:relative parent. */
export function GrainOverlay(props: GrainOverlayProps): JSX.Element;
