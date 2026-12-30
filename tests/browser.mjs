import { chromium, webkit } from 'playwright'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const url = pathToFileURL(resolve('dist/index.html')).href
mkdirSync('docs/provere', { recursive: true })
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch()
  try {
    for (const [width, height] of [
      [1366, 768],
      [1440, 900],
      [390, 844],
      [360, 800],
    ]) {
      const context = await browser.newContext({
        viewport: { width, height },
        offline: true,
        reducedMotion: 'reduce',
      })
      const page = await context.newPage()
      const errors = []
      page.on('pageerror', (e) => errors.push(e.message))
      const shot = (name) =>
        page.screenshot({
          path: 'docs/provere/' + engine.name() + '-' + width + '-' + name + '.png',
          fullPage: true,
        })
      const hit = (name) => page.getByRole('button', { name, exact: true }).click()
      const wait = () => page.waitForTimeout(340)
      await page.goto(url)
      await page.waitForSelector('.choose')
      await page.evaluate(() => document.fonts.ready)
      await shot('izbor')
      assert.equal(
        await page
          .locator('video')
          .first()
          .evaluate((v) => v.paused),
        true,
      )
      await page.locator('.choose').first().dblclick()
      await wait()
      assert.equal(await page.locator('.strip img').count(), 1)
      await hit('Vrati izbor')
      await page.keyboard.press('1')
      await hit('Počni ponovo')
      await wait()
      assert.equal(await page.locator('.strip img').count(), 0)
      for (const side of '112112') {
        await page.keyboard.press(side)
        await wait()
      }
      await hit('Pogledaj moje preporuke')
      await shot('procena')
      await hit('Uporedi dve liste')
      await shot('poredjenje')
      assert.equal(await page.locator('.new').count(), 2)
      const range = page.getByRole('slider')
      await range.press('Home')
      assert.equal(await page.locator('.new').count(), 0)
      await range.press('End')
      await page.locator('.new').first().click()
      await page.waitForSelector('.swap')
      await page.keyboard.press('Escape')
      await hit('Šta smo saznali?')
      await shot('kraj')
      await hit('Ponovi')
      assert.deepEqual(errors, [])
      console.log(engine.name(), width, height, 'OK')
      await context.close()
    }
  } finally {
    await browser.close()
  }
}
