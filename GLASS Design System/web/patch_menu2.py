import io
p='GlassMenu.tsx'
t=io.open(p,encoding='utf-8').read()
t=t.replace("    if (!focusOnOpen) return\n", "    if (!focusOnOpen) {\n      setActive(-1)\n      return\n    }\n")
io.open(p,'w',encoding='utf-8',newline='').write(t)
print('ok')
