import io
p='GlassMenu.tsx'
t=io.open(p,encoding='utf-8').read()

t=t.replace("""  tone?: GlassTone
  'aria-label'?: string
  className?: string
  style?: React.CSSProperties
}""","""  tone?: GlassTone
  /** Move focus to the first item on open. Set false for a menu shown as a still. */
  focusOnOpen?: boolean
  'aria-label'?: string
  className?: string
  style?: React.CSSProperties
}""")

t=t.replace("""  placement = 'bottom-start',
  tone = 'dark',
  'aria-label': ariaLabel = '菜单',""","""  placement = 'bottom-start',
  tone = 'dark',
  focusOnOpen = true,
  'aria-label': ariaLabel = '菜单',""")

t=t.replace("""    const frame = requestAnimationFrame(() => itemRefs.current[first]?.focus())""","""    if (!focusOnOpen) return
    const frame = requestAnimationFrame(() => itemRefs.current[first]?.focus())""")

t=t.replace("""                cursor: item.disabled ? 'not-allowed' : 'pointer',
                opacity: item.disabled ? 0.38 : 1,""","""                cursor: item.disabled ? 'not-allowed' : 'pointer',
                opacity: item.disabled ? 0.38 : 1,
                outline: 'none',""")

io.open(p,'w',encoding='utf-8',newline='').write(t)
print('menu patched')
