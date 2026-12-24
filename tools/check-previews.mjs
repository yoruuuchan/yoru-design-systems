// Run in a Git checkout. Reuse the browser version pinned by the publishing kit.
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const { chromium } = createRequire(join(root, 'YORU Content Design System/package.json'))('playwright')
const tracked = new Set(execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean))
// Original uploads can require a live API. Typography studies compare remote font families.
const pages = [...tracked].filter(file => file.endsWith('.html') && !/\/(uploads|explorations)\//.test(file))
if (!pages.length) throw new Error('No tracked preview pages')
const origin = 'https://preview.invalid'
const browser = await chromium.launch()
let failed = 0

async function check(file) {
  const phone = /\/ui_kits\/(mobile_app|portrait|app|console|showcase)\//.test(file) || file.endsWith('/PhotoEssay.dc.html')
  const viewport = phone ? { width: 390, height: 844 } : { width: 1440, height: 900 }
  const page = await browser.newPage({ viewport, serviceWorkers: 'block' })
  const issues = new Set()
  try {
    page.on('pageerror', error => issues.add(error.message))
    await page.route('**/*', route => {
      const url = new URL(route.request().url())
      const local = decodeURIComponent(url.pathname.slice(1))
      if (url.origin === origin) {
        // A new editor session has no saved image replacements.
        if (local.endsWith('/.image-slots.state.json')) return route.fulfill({ json: {} })
        if (tracked.has(local)) return route.fulfill({ path: join(root, local) })
      }
      issues.add('Unavailable offline ' + url.href)
      return route.abort()
    })
    await page.goto(origin + '/' + file, { timeout: 15000 })
    await page.waitForFunction(() => {
      const root = document.getElementById('root')
      if (root && !root.childElementCount) return false
      if (document.querySelector('x-dc') && document.body.innerText.trim().length < 10) return false
      return !!document.body.innerText.trim() || !!document.images.length
    }, undefined, { timeout: 5000 })
    await page.evaluate(async phone => {
      await document.fonts.ready
      const images = [...document.images, ...Array.from(document.querySelectorAll('image-slot[src]'),
        slot => slot.shadowRoot?.querySelector('.frame img'))]
      await Promise.all(images.map(img => img?.decode()))
      if (images.some(img => !img?.naturalWidth)) throw new Error('Image failed to render')
      if (phone && document.documentElement.scrollWidth > innerWidth) {
        throw new Error('Preview exceeds the phone width')
      }
      const glass = Array.from(document.querySelectorAll('.glass-piece'), el => el.getBoundingClientRect())
      for (const a of glass) {
        if (glass.some(b => a !== b && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top)) {
          throw new Error('Showcase cards overlap')
        }
      }
    }, phone)
  } catch (error) {
    issues.add(error.message)
  } finally {
    await page.close()
  }
  if (issues.size) {
    failed++
    console.error(file, ...issues)
  }
}

try {
  const queue = pages.values()
  await Promise.all(Array.from({ length: 3 }, async () => {
    for (const file of queue) await check(file)
  }))
  console.log(pages.length - failed + ' of ' + pages.length + ' offline previews passed')
  if (failed) process.exitCode = 1
} finally {
  await browser.close()
}
