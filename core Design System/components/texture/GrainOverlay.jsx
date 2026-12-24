import React from 'react';

export function GrainOverlay({ src, opacity = 'var(--grain-opacity, 0.18)', blendMode = 'multiply', style, ...rest }) {
  return (
    <div
      aria-hidden
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        backgroundImage: src ? `url("${src}")` : 'var(--bg-grain-pattern)',
        backgroundSize: '200px 200px',
        opacity,
        mixBlendMode: blendMode,
        ...style,
      }}
      {...rest}
    />
  );
}
