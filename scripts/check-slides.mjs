import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { chromium } from 'playwright'
import pixelmatch from 'pixelmatch'
import { PNG } from 'pngjs'
import { inspectSlide, renderDeck, slidevCommand } from './slide-browser.mjs'

const { values: { base } } = parseArgs({ options: { base: { type: 'string' } } })
const root = process.cwd()
const report = resolve('.slide-checks')
const builds = mkdtempSync(join(tmpdir(), 'slide-theme-builds-'))
const fixture = { name: 'invalid', source: 'tests/fixtures/invalid/slides.md' }
const expectedFailures = [
  'heading-wrap', 'header-collision', 'image-load', 'rows-count', 'bubbles-count', 'bubble-overflow',
]
let failed = false

function error(source, number, reason) {
  failed = true
  const message = `${source}${number ? ` · page ${number}` : ''} · ${reason}`
  if (process.env.GITHUB_ACTIONS) {
    const escaped = message.replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A')
    console.error(`::error::${escaped}`)
  }
  else {
    console.error(message)
  }
}

function decks(repo) {
  return [
    { name: 'demo', source: 'demo/slides.md' },
    ...globSync('examples/*/slides.md', { cwd: repo }).sort().map(source => ({
      name: basename(dirname(source)),
      source,
    })),
  ]
}

async function capture(browser, repo, deck, group) {
  const { name, source } = deck
  const destination = join(report, group, name)
  const entry = join(repo, source)
  const output = name === 'demo' ? join(repo, 'dist') : join(builds, group, name)
  const pages = []
  mkdirSync(destination, { recursive: true })

  try {
    const [command, ...args] = name === 'demo' ? ['npm', 'run', 'build']
      : [slidevCommand(repo), 'build', entry, '--out', output]
    execFileSync(command, args, { cwd: repo, stdio: 'inherit' })

    await renderDeck(browser, { entry, output }, async ({ page, activeSlide, number, frontmatter }, load) => {
      const result = { number, issues: [] }
      pages.push(result)

      try {
        await load()
        result.image = `${group}/${name}/${number}.png`
        await page.screenshot({ path: join(report, result.image), animations: 'disabled' })
        if (group !== 'base') {
          const inspection = await activeSlide.evaluate(inspectSlide, frontmatter.layout ?? 'default')
          Object.assign(result, inspection)
        }
      }
      catch (cause) {
        result.issues.push({ code: 'render', reason: cause.message })
        if (!result.image || !existsSync(join(report, result.image)))
          delete result.image
        if (group === 'base')
          error(`Base ${source}`, number, cause.message)
      }
    })
  }
  catch (cause) {
    error(group === 'base' ? `Base ${source}` : source, null, cause.message)
  }
  return { ...deck, pages }
}

function compare(current, previous) {
  if (!previous?.image || !current.image)
    return

  const before = PNG.sync.read(readFileSync(join(report, previous.image)))
  const after = PNG.sync.read(readFileSync(join(report, current.image)))
  const { width, height } = after
  const difference = new PNG({ width, height })
  // Chromium can round antialiased photo edges differently between captures.
  const changed = pixelmatch(before.data, after.data, difference.data, width, height, {
    threshold: 0.02,
    includeAA: true,
  })
  if (changed) {
    current.diff = current.image.replace(/^current\//, 'diff/')
    const path = join(report, current.diff)
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, PNG.sync.write(difference))
  }
  current.changedPixels = changed
}

function escapeHtml(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

function writeReport(current, previous, negative) {
  const sections = [...current, negative].map(deck => {
    const before = previous.find(item => item.source === deck.source)
    const cards = deck.pages.map(page => {
      const old = before?.pages.find(item => item.number === page.number)
      compare(page, old)
      const status = page.checked === true ? 'Expected failure detected'
        : page.issues.length ? 'Failed'
        : page.changedPixels ? `${page.changedPixels.toLocaleString('en')} changed pixels`
        : page.changedPixels === 0 ? 'No pixel changes above threshold'
        : base && deck !== negative && !old ? 'New page' : 'Passed'
      const image = page.image ? `<a href="${escapeHtml(page.image)}"><img loading="lazy" src="${escapeHtml(page.image)}" alt="Page ${page.number}"></a>` : ''
      const links = page.diff ? `<p><a href="${escapeHtml(old.image)}">Base</a> · <a href="${escapeHtml(page.diff)}">Diff</a></p>` : ''
      const issues = page.issues.map(({ reason }) => `<li>${escapeHtml(reason)}</li>`).join('')
      return `<article>${image}<h3>Page ${page.number} · ${escapeHtml(page.layout ?? 'Unknown layout')}</h3><p>${status}</p>${links}${issues ? `<ul>${issues}</ul>` : ''}</article>`
    })
    return `<section><h2>${escapeHtml(deck.name)} · ${deck.pages.length} pages</h2><div class="pages">${cards.join('')}</div></section>`
  })

  const removed = previous.flatMap(deck => {
    const remaining = current.find(item => item.source === deck.source)?.pages ?? []
    return deck.pages.filter(page => page.image && !remaining.some(item => item.number === page.number))
      .map(({ number, image }) => ({ name: deck.name, source: deck.source, number, image }))
  })
  const removedLinks = removed.map(page =>
    `<li><a href="${escapeHtml(page.image)}">${escapeHtml(page.name)} · page ${page.number}</a></li>`)

  writeFileSync(join(report, 'index.html'), `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Slide checks</title>
<style>
body { font: 16px system-ui, sans-serif; margin: 2rem; background: #f1f5f9; color: #172033 }
.pages { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 16rem), 1fr)); gap: 1rem }
article { background: white; padding: .75rem; border-radius: .5rem; overflow-wrap: anywhere }
img { display: block; width: 100%; aspect-ratio: 16 / 9; border: 1px solid #cbd5e1 }
h3 { font-size: 1rem }
</style>
<h1>Slide checks</h1>
${sections.join('\n')}
${removed.length ? `<h2>Removed pages</h2><ul>${removedLinks.join('')}</ul>` : ''}
</html>`)
  writeFileSync(join(report, 'results.json'), JSON.stringify({ current, negative, removed }, null, 2))
}

for (const group of ['current', 'base', 'diff', 'fixture'])
  rmSync(join(report, group), { recursive: true, force: true })

try {
  const browser = await chromium.launch()
  try {
    const current = []
    for (const deck of decks(root)) {
      const result = await capture(browser, root, deck, 'current')
      current.push(result)
      for (const page of result.pages) {
        console.log(`${deck.name} · page ${page.number} · ${page.layout ?? 'render'} · ${page.issues.length ? 'FAIL' : 'PASS'}`)
        for (const issue of page.issues)
          error(deck.source, page.number, issue.reason)
      }
    }

    const demo = current.find(deck => deck.name === 'demo')
    const demonstrated = new Set(demo.pages.filter(page => !page.issues.length).map(page => page.layout))
    const layouts = globSync('layouts/*.vue', { cwd: root }).map(file => basename(file, '.vue'))
    for (const layout of layouts) {
      if (!demonstrated.has(layout))
        error(demo.source, null, `Demo has no passing page for layout "${layout}"`)
    }

    const negative = await capture(browser, root, fixture, 'fixture')
    try {
      assert.equal(negative.pages.length, expectedFailures.length)
      for (const [index, code] of expectedFailures.entries()) {
        const page = negative.pages[index]
        const issue = page.issues.find(issue => issue.code === code)
        page.checked = Boolean(issue)
        if (issue)
          console.log(`${fixture.source} · page ${page.number} · detected ${code}: ${issue.reason}`)
        else
          error(fixture.source, page.number, `Expected ${code}, got ${page.issues.map(issue => issue.code).join(', ') || 'no failures'}`)
      }
    }
    catch (cause) {
      error(fixture.source, null, cause.message)
    }

    const previous = []
    if (base) {
      const repo = resolve(base)
      for (const deck of decks(repo))
        previous.push(await capture(browser, repo, deck, 'base'))
    }

    writeReport(current, previous, negative)
    const count = current.reduce((sum, deck) => sum + deck.pages.length, 0)
    console.log(`Checked ${count} pages in ${current.length} decks, including ${demonstrated.size} demo layouts. Report: ${join(report, 'index.html')}`)
    if (process.env.GITHUB_STEP_SUMMARY) {
      const changes = current.flatMap(deck => deck.pages).filter(page => page.changedPixels).length
      writeFileSync(process.env.GITHUB_STEP_SUMMARY,
        `## Slide checks\n\n${count} pages in ${current.length} decks, ${demonstrated.size} demo layouts, ${changes} pages with pixel changes above threshold.\n\nDownload the **slide-checks** artifact and open \`index.html\`.\n`,
        { flag: 'a' })
    }
  }
  finally {
    await browser.close()
  }
}
finally {
  rmSync(builds, { recursive: true, force: true })
}
if (failed)
  process.exitCode = 1
