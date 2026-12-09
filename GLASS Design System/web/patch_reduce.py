import io

def patch(path, pairs):
    t = io.open(path, encoding='utf-8').read()
    for old, new in pairs:
        if old not in t:
            print('MISS', path, old[:60])
        t = t.replace(old, new)
    io.open(path, 'w', encoding='utf-8', newline='').write(t)

patch('GlassSlider.tsx', [
    ("import { CONTROL_TOKENS, focusRing, focusedByKeyboard, glassThumb, glassTrack, useSyncedState, type GlassTone } from './glass-controls'",
     "import { CONTROL_TOKENS, focusRing, focusedByKeyboard, glassThumb, glassTrack, useReducedMotion, useSyncedState, type GlassTone } from './glass-controls'"),
    ("const glassActive = glass === 'pressed' && active",
     "const reduce = useReducedMotion()\n  const glassActive = glass === 'pressed' && active"),
    ("transition: glassOnTrack ? 'none' : 'background-color 180ms',",
     "transition: reduce || glassOnTrack ? 'none' : 'background-color 180ms',"),
    ("transform: `scale(${active ? 1.1 : 1})`,",
     "transform: `scale(${active && !reduce ? 1.1 : 1})`,"),
    ("transition: 'transform 160ms cubic-bezier(0.2, 0.8, 0.2, 1)',",
     "transition: reduce ? 'none' : 'transform 160ms cubic-bezier(0.2, 0.8, 0.2, 1)',"),
])

patch('GlassButton.tsx', [
    ("import { CONTROL_TOKENS, focusRing, focusedByKeyboard, type GlassTone } from './glass-controls'",
     "import { CONTROL_TOKENS, focusRing, focusedByKeyboard, useReducedMotion, type GlassTone } from './glass-controls'"),
    ("const tokens = CONTROL_TOKENS[tone]\n  const spec = SIZES[size]",
     "const tokens = CONTROL_TOKENS[tone]\n  const spec = SIZES[size]\n  const reduce = useReducedMotion()"),
    ("transform: pressed && squash ? 'scaleX(1.07) scaleY(0.91)' : 'scale(1)',",
     "transform: pressed && squash && !reduce ? 'scaleX(1.07) scaleY(0.91)' : 'scale(1)',"),
    ("transition: 'transform 160ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 160ms',",
     "transition: reduce ? 'none' : 'transform 160ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 160ms',"),
])

patch('GlassToolbar.tsx', [
    ("import { CONTROL_TOKENS, focusRing, type GlassTone } from './glass-controls'",
     "import { CONTROL_TOKENS, focusRing, useReducedMotion, type GlassTone } from './glass-controls'"),
    ("const tokens = CONTROL_TOKENS[tone]\n  const [focused, setFocused] = React.useState(false)",
     "const tokens = CONTROL_TOKENS[tone]\n  const reduce = useReducedMotion()\n  const [focused, setFocused] = React.useState(false)"),
    ("transition: 'background-color 160ms',",
     "transition: reduce ? 'none' : 'background-color 160ms',"),
])

patch('GlassMenu.tsx', [
    ("import { CONTROL_TOKENS, type GlassTone } from './glass-controls'",
     "import { CONTROL_TOKENS, useReducedMotion, type GlassTone } from './glass-controls'"),
    ("const tokens = CONTROL_TOKENS[tone]\n  const light = tone === 'light'",
     "const tokens = CONTROL_TOKENS[tone]\n  const light = tone === 'light'\n  const reduce = useReducedMotion()"),
    ("transition: 'opacity 140ms cubic-bezier(0.2, 0.8, 0.2, 1), transform 140ms cubic-bezier(0.2, 0.8, 0.2, 1)',",
     "transition: reduce ? 'none' : 'opacity 140ms cubic-bezier(0.2, 0.8, 0.2, 1), transform 140ms cubic-bezier(0.2, 0.8, 0.2, 1)',"),
    ("transform: open ? 'scale(1)' : 'scale(0.96)',",
     "transform: open || reduce ? 'scale(1)' : 'scale(0.96)',"),
])

patch('GlassTabBar.tsx', [
    ("import { CONTROL_TOKENS, type GlassTone } from './glass-controls'",
     "import { CONTROL_TOKENS, useReducedMotion, type GlassTone } from './glass-controls'"),
    ("const tokens = CONTROL_TOKENS[tone]\n  const light = tone === 'light'",
     "const tokens = CONTROL_TOKENS[tone]\n  const light = tone === 'light'\n  const reduce = useReducedMotion()"),
    ("transform: `scale(${isPressed ? 0.96 : 1})`,",
     "transform: `scale(${isPressed && !reduce ? 0.96 : 1})`,"),
    ("transition: 'transform 140ms cubic-bezier(0.2, 0.8, 0.2, 1), color 160ms, background-color 160ms',",
     "transition: reduce ? 'none' : 'transform 140ms cubic-bezier(0.2, 0.8, 0.2, 1), color 160ms, background-color 160ms',"),
])
print('done')
