import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { copyFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { renderDeck, slidevCommand } from './slide-browser.mjs'

const root = process.cwd()
const theme = JSON.parse(readFileSync('package.json'))
const temp = realpathSync(mkdtempSync(join(tmpdir(), 'slide-theme-package-')))
const project = join(temp, 'consumer')
const componentRoots = new Map(Object.entries({
  SlideDecoration: 'svg.art', AsariArt: 'svg.art',
  FlowDiagram: 'div.flow', AsariFlow: 'div.flow',
  SlideIcon: 'svg.lucide', AsariIcon: 'svg.lucide',
  PhotoCard: 'figure:has(img)', AsariPhoto: 'figure:has(img)',
  EquipmentGrid: 'div.tiles', AsariTiles: 'div.tiles',
  FeatureRow: 'section.feature', AsariRow: 'section.feature',
  SlideFrame: 'div.slidev-layout.asari', AsariFrame: 'div.slidev-layout.asari',
}))
const layoutSelectors = new Map([
  ['cover', '.opening'], ['closing', '.closing'], ['none', ''],
  ...['overview', 'split', 'gallery', 'photo', 'rows', 'default', 'bubbles'].map(name => [name, `.a-${name}`]),
])

const seenLayouts = new Set()

try {
  const packed = JSON.parse(execFileSync('npm', ['pack', '--json', '--pack-destination', temp], { cwd: root }))
  const tarball = join(temp, packed[0].filename)
  console.log(`Packed ${packed[0].filename}`)
  mkdirSync(project)
  writeFileSync(join(project, 'package.json'), JSON.stringify({
    name: 'slide-theme-consumer-test',
    private: true,
    type: 'module',
    dependencies: { [theme.name]: `file:${tarball}` },
    devDependencies: { '@slidev/cli': theme.devDependencies['@slidev/cli'], vue: theme.devDependencies.vue },
    overrides: theme.overrides,
  }, null, 2))
  // Seed transitive resolutions while npm installs the tarball into empty node_modules.
  copyFileSync(join(root, 'package-lock.json'), join(project, 'package-lock.json'))
  execFileSync('npm', ['install', '--prefer-offline', '--no-audit', '--no-fund'], { cwd: project, stdio: 'inherit' })
  const installed = join(project, 'node_modules', theme.name)
  assert.equal(realpathSync(installed), installed, 'Expected an unpacked npm dependency in the isolated project')
  cpSync(join(root, 'tests/fixtures/packed'), project, { recursive: true })

  const entry = join(project, 'slides.md')
  const output = join(project, 'dist')
  execFileSync(slidevCommand(project), ['build', entry, '--out', output], { cwd: project, stdio: 'inherit' })

  const browser = await chromium.launch()
  try {
    await renderDeck(browser, { entry, output }, async ({ activeSlide, number, frontmatter }, load) => {
      try {
        await load()
        const layout = activeSlide.locator(`.slidev-layout.asari${layoutSelectors.get(frontmatter.layout)}`)
        assert.equal(await layout.count(), 1, `Missing theme layout ${frontmatter.layout}`)
        seenLayouts.add(frontmatter.layout)

        for (const marker of await activeSlide.locator('[data-smoke]').all()) {
          const component = await marker.getAttribute('data-smoke')
          const selector = componentRoots.get(component)
          assert.ok(selector && await marker.evaluate((element, selector) => element.matches(selector), selector),
            `${component} did not render its expected element`)
          componentRoots.delete(component)
        }

        const broken = await layout.locator('img').evaluateAll(images =>
          images.filter(image => !image.naturalWidth || !image.naturalHeight).map(image => image.src))
        assert.deepEqual(broken, [], 'A package fixture image failed to load')

        if (frontmatter.layout === 'default') {
          const result = await layout.evaluate(async element => {
            const base = getComputedStyle(element)
            const english = getComputedStyle(element.querySelector('header span'))
            const fonts = [
              ['Inter Variable', 'Latin'],
              ['Noto Sans JP Variable', '日本語'],
              ['Fugaz One', 'Text'],
            ]
            const loaded = await Promise.all(fonts.map(async ([family, sample]) => {
              const faces = await document.fonts.load(`400 20px "${family}"`, sample)
              return faces.length > 0 && faces.every(face => face.status === 'loaded')
            }))
            return {
              fonts: fonts.filter((_, index) => !loaded[index]).map(([family]) => family),
              styled: base.display === 'flex' && base.overflow === 'hidden'
                && base.fontSize === base.getPropertyValue('--asari-body').trim()
                && base.fontFamily.includes('Inter Variable') && base.fontFamily.includes('Noto Sans JP Variable')
                && english.fontFamily.includes('Fugaz One'),
            }
          })
          assert.deepEqual(result.fonts, [], 'Package fonts failed to load')
          assert.ok(result.styled, 'Package styles or tokens were not applied')
        }
        console.log(`Packed theme · page ${number} · ${frontmatter.layout} · PASS`)
      }
      catch (cause) {
        throw new Error(`Packed theme · page ${number} · ${cause.message}`, { cause })
      }
    })
    assert.deepEqual(seenLayouts, new Set(layoutSelectors.keys()), 'Layouts missing from the package smoke test')
    assert.deepEqual([...componentRoots.keys()], [], 'Components missing from the package smoke test')
  }
  finally {
    await browser.close()
  }
}
finally {
  rmSync(temp, { recursive: true, force: true })
}
