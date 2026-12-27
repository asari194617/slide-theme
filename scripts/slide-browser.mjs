import { createServer } from 'node:http'
import { once } from 'node:events'
import { join } from 'node:path'
import { resolveOptions } from '@slidev/cli'
import sirv from 'sirv'

const viewport = { width: 960, height: 540 }

export async function renderDeck(browser, { entry, output }, visit) {
  const { data: { slides, config } } = await resolveOptions({ entry }, 'build')
  if (slides.length === 0)
    throw new Error('Slidev found no pages')

  const server = createServer(sirv(output, { single: true }))
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    colorScheme: 'light',
    reducedMotion: 'reduce',
  })

  try {
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    const page = await context.newPage()
    page.setDefaultTimeout(15_000)
    const origin = `http://127.0.0.1:${server.address().port}`
    const prefix = config.routerMode === 'hash' ? '/#/' : '/'

    for (const [index, slide] of slides.entries()) {
      const number = index + 1
      const activeSlide = page.locator(`#slide-content .slidev-page-active[data-slidev-no="${number}"]`)
      await visit({ page, activeSlide, number, frontmatter: slide.frontmatter }, async () => {
        const response = await page.goto(origin + prefix + number, { waitUntil: 'domcontentloaded' })
        if (!response?.ok())
          throw new Error(`Slidev returned HTTP ${response?.status()}`)

        // A page wrapper can mount before its compiled Markdown and styles are ready.
        await activeSlide.locator('.slidev-layout.asari').waitFor()
        await activeSlide.locator('img').evaluateAll(images => {
          for (const image of images)
            image.loading = 'eager'
        })
        await page.waitForFunction(number => {
          const slide = document.querySelector(`.slidev-page-active[data-slidev-no="${number}"]`)
          return document.fonts.status === 'loaded'
            && [...slide.querySelectorAll('img')].every(image => image.complete)
        }, number)
        await activeSlide.evaluate(async slide => {
          await document.fonts.ready
          await Promise.allSettled([...slide.querySelectorAll('img')].map(image => image.decode()))
        })
      })
    }
  }
  finally {
    await context.close()
    if (server.listening)
      await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()))
  }
}

export function slidevCommand(root) {
  return join(root, 'node_modules', '.bin', process.platform === 'win32' ? 'slidev.cmd' : 'slidev')
}

// Runs in Chromium with the loaded slide's actual glyph and element rectangles.
export function inspectSlide(slide, expectedLayout) {
  const layout = slide.querySelector('.slidev-layout.asari')
  const name = layout.classList.contains('opening') ? 'cover'
    : layout.classList.contains('closing') ? 'closing'
    : Array.from(layout.classList).find(className => className.startsWith('a-'))?.slice(2)
  const issues = []
  const fail = (code, reason) => issues.push({ code, reason })
  const tolerance = 1
  const bounds = document.querySelector('#slide-content').getBoundingClientRect()
  if (Math.abs(bounds.width * 9 / 16 - bounds.height) > tolerance)
    fail('aspect-ratio', `Slide is ${bounds.width} × ${bounds.height}, expected 16:9`)
  if (name !== expectedLayout)
    fail('layout', `Rendered layout is ${name ?? 'unknown'}, expected ${expectedLayout}`)

  function textRects(element) {
    if (!element)
      return []
    const rects = []
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
    const range = document.createRange()
    while (walker.nextNode()) {
      const node = walker.currentNode
      if (!node.textContent.trim() || getComputedStyle(node.parentElement).visibility === 'hidden')
        continue
      range.selectNodeContents(node)
      rects.push(...Array.from(range.getClientRects()).filter(rect => rect.width && rect.height))
    }
    return rects
  }

  function overlaps(a, b) {
    return Math.min(a.right, b.right) - Math.max(a.left, b.left) > tolerance
      && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > tolerance
  }

  function outsideSlide(rect) {
    return rect.left < bounds.left - tolerance || rect.right > bounds.right + tolerance
      || rect.top < bounds.top - tolerance || rect.bottom > bounds.bottom + tolerance
  }

  const heading = textRects(layout.querySelector('h1'))
  const firstLine = heading[0]
  if (!firstLine)
    fail('heading-missing', 'Slide heading is missing')
  else if (heading.some(rect => Math.abs((rect.top + rect.bottom) - (firstLine.top + firstLine.bottom))
    > Math.min(rect.height, firstLine.height)))
    fail('heading-wrap', 'Slide heading wraps to more than one line')

  const header = layout.querySelector(':scope > header')
  const english = textRects(header?.querySelector(':scope > span[lang="en"]'))
  const left = [...heading, ...textRects(header?.querySelector('small'))]
  if (left.some(rect => english.some(label => overlaps(rect, label))))
    fail('header-collision', 'The heading or chapter overlaps the upper-right English label')
  if ([...left, ...english].some(outsideSlide))
    fail('header-clipped', 'Heading, chapter or upper-right English label extends beyond the slide')

  const failedFonts = new Set(Array.from(document.fonts)
    .filter(face => face.status === 'error').map(face => face.family))
  for (const family of failedFonts)
    fail('font-load', `Font could not be loaded: ${family}`)

  const images = Array.from(layout.querySelectorAll('img'))
  if (name === 'photo' && !images.some(image => image.matches('figure img')))
    fail('image-missing', 'Photo layout has no photo')
  for (const image of images) {
    const source = image.currentSrc || image.getAttribute('src') || '(no src)'
    const rect = image.getBoundingClientRect()
    if (!image.complete || !image.naturalWidth || !image.naturalHeight)
      fail('image-load', `Image could not be loaded: ${source}`)
    else if (!rect.width || !rect.height)
      fail('image-hidden', `Image has no visible area: ${source}`)
    else if (outsideSlide(rect))
      fail('image-clipped', `Image extends beyond the slide: ${source}`)
  }

  if (name === 'rows') {
    const count = layout.querySelectorAll('main .feature').length
    if (count !== 2)
      fail('rows-count', `Expected 2 rows, found ${count}`)
  }
  if (name === 'bubbles') {
    const bubbles = Array.from(layout.querySelectorAll('main li'))
    if (bubbles.length !== 6)
      fail('bubbles-count', `Expected 6 bubbles, found ${bubbles.length}`)

    for (const [index, bubble] of bubbles.entries()) {
      const { left, top, width, height } = bubble.getBoundingClientRect()
      const x = left + width / 2
      const y = top + height / 2
      const outsideCircle = textRects(bubble).some(rect => {
        const dx = Math.max(Math.abs(rect.left - x), Math.abs(rect.right - x))
        const dy = Math.max(Math.abs(rect.top - y), Math.abs(rect.bottom - y))
        return Math.hypot(dx / (width / 2 + tolerance), dy / (height / 2 + tolerance)) > 1
      })
      if (outsideCircle)
        fail('bubble-overflow', `Text extends beyond bubble ${index + 1}`)
    }
  }
  return { layout: name, issues }
}
