import io

def patch(path, pairs):
    t = io.open(path, encoding='utf-8').read()
    for old, new in pairs:
        if old not in t:
            print('MISS', path, old[:70])
        t = t.replace(old, new)
    io.open(path, 'w', encoding='utf-8', newline='').write(t)

patch('segmented-control.md', [
    ('Reduced motion: cross-fade the pill instead of sliding it.',
     'Reduced motion: the pill jumps straight to the new slot, with no travel.'),
])

patch('menu.md', [
    ('Reduced motion: opacity only, no scale.',
     'Reduced motion: the panel appears instantly — no scale, no fade.'),
    ('- Reduced motion: opacity only.',
     '- Reduced motion: the panel appears instantly (no scale or fade).'),
])

patch('slider.md', [
    ('- Reduced motion: no scale, no lens; value still changes continuously.',
     '- Reduced motion: no thumb scale; the transient glass still appears, because it is a state rather than motion, and the value still changes continuously.'),
    ('- Reduced motion: no scale, no lens; the value still changes continuously.',
     '- Reduced motion: no thumb scale; the transient glass still appears instantly; the value still changes continuously.'),
])

patch('bottom-sheet.md', [
    ('- Reduced motion: fade the sheet in and out instead of sliding.',
     '- Reduced motion: fade the sheet in and out instead of sliding. **Not implemented yet** in `GlassSheet`: Vaul owns the animation, so the planned fix is a wrapper that swaps slide for fade when `prefers-reduced-motion: reduce`.'),
    ('- Reduced motion: fade instead of slide; no grabber bounce.',
     '- Reduced motion: not implemented yet. `GlassSheet` inherits Vaul\'s slide; the planned fix is an opacity-only open/close under `prefers-reduced-motion: reduce`, with no grabber bounce.'),
])

patch('tab-bar.md', [
    ('- Reduced motion: instant selection, fade content.',
     '- Reduced motion: selection is instant (no pill travel); cross-fading the content is the host app\'s job.'),
])
print('docs patched')
