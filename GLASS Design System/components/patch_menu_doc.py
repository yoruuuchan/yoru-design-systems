import io
p='menu.md'
t=io.open(p,encoding='utf-8').read()
t=t.replace("""- Keyboard and outside-click handling are built in; focus returns to the trigger on close.""","""- Keyboard and outside-click handling are built in; focus returns to the trigger on close.
- `focusOnOpen` (default `true`) moves focus to the first item. Set it to `false` when the menu is
  rendered as a still, for example in a gallery, so opening it cannot steal focus on page load.""")
io.open(p,'w',encoding='utf-8',newline='').write(t)
print('ok')
