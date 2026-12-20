import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const server = await preview({ preview: { port: 0, host: '127.0.0.1' } })
let browser
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
    args: ['--enable-unsafe-swiftshader'],
  })
  const page = await browser.newPage({ viewport: { width: 960, height: 600 } })
  page.setDefaultTimeout(15000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  // Measure WebGL calls in the browser without exposing debug controls in the game.
  await page.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype
    window.sample = { calls: 0, frames: [], contextsLost: 0 }
    window.resources = new WeakMap()
    const sample = window.sample
    function count(name, key, amount) {
      const original = gl[name]
      gl[name] = function (...args) {
        if (!window.resources.has(this)) {
          this.canvas.addEventListener('webglcontextlost', () => sample.contextsLost++)
          window.resources.set(this, { textures: 0, buffers: 0 })
        }
        if (key === 'calls') sample.calls++
        else window.resources.get(this)[key] += amount
        return original.apply(this, args)
      }
    }
    for (const name of ['Texture', 'Buffer']) {
      const key = name.toLowerCase() + 's'
      count('create'+name, key, 1)
      count('delete'+name, key, -1)
    }
    for (const name of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']) {
      count(name,'calls',1)
    }
    function measure() {
      if (sample.calls) sample.frames.push(sample.calls)
      sample.calls = 0
      if (sample.frames.length > 30) sample.frames.shift()
      requestAnimationFrame(measure)
    }
    requestAnimationFrame(measure)
  })
  const button = name => page.getByRole('button', { name, exact: true })
  const position = page.getByTestId('position')
  const getPosition = async () => (await position.innerText()).match(/-?\d+\.\d+/g).map(Number)
  const snapshot = async label => {
    const metrics = await page.evaluate(() => ({
      ...window.sample, frames: window.sample.frames.slice(-4),
      ...window.resources.get(document.querySelector('canvas').getContext('webgl2')),
      heapMB: Math.round(performance.memory.usedJSHeapSize/1e6),
      width: document.querySelector('canvas').width,
    }))
    console.log(label, { ...metrics, fps: await page.getByTestId('fps').innerText() })
    return metrics
  }
  const locked = on => page.waitForFunction(value => !!document.pointerLockElement === value, on)
  const choose = async quality => {
    await button('Settings').click()
    await button(quality).click()
    assert.equal(await button(quality).getAttribute('aria-pressed'), 'true')
    await button('Back').click()
  }
  const start = async name => {
    await button(name).click()
    await position.waitFor()
    await locked(true)
  }
  await page.goto(server.resolvedUrls.local[0])
  if (process.env.SHOTS) {
    for (const [width,height] of [[390,844],[820,1180],[1280,720],[1920,1080],[896,414]]) {
      await page.setViewportSize({width,height})
      await button("Enter world").waitFor()
      await page.evaluate(() => document.fonts.ready)
      await page.screenshot({path:"/tmp/gv-"+width+".png"})
    }
    await page.setViewportSize({width:960,height:600})
  }
  await button('Controls').click()
  await page.getByText('Sprint').waitFor()
  await page.keyboard.press('Escape')
  await button('Enable sound').click()
  await button('Mute sound').click()
  await start('Enter world')
  await page.waitForTimeout(2100)
  const high = await snapshot('High')
  if (process.env.SHOTS) await page.screenshot({path:"/tmp/gv-high.png"})
  assert.equal(high.width,960)
  const spawn = await getPosition()
  console.log('Spawn',spawn)
  await page.keyboard.press('Space')
  await page.waitForTimeout(650)
  await snapshot('High during jump')
  await page.waitForTimeout(1000)
  assert.deepEqual(await getPosition(), spawn)
  await page.keyboard.press('e')
  await page.getByText('src/core/engine.ts').waitFor()
  await page.getByText('initialize, tick, dispose').waitFor()
  await locked(false)
  await start('Resume')
  await page.evaluate(() => document.exitPointerLock())
  await button('Resume').waitFor()
  await choose('Low')
  await start('Resume')
  await page.waitForTimeout(1600)
  const low = await snapshot('Low')
  if (process.env.SHOTS) await page.screenshot({path:"/tmp/gv-low.png"})
  assert.equal(low.width,624)
  assert.ok(low.textures < high.textures)
  assert.deepEqual(await getPosition(), spawn)

  // Record positions at the HUD's own sampling rate, including the jump apex.
  await page.evaluate(() => {
    window.positions = []
    const element = document.querySelector('[data-testid="position"]')
    new MutationObserver(() => {
      window.positions.push(element.innerText.match(/-?\d+\.\d+/g).map(Number))
    }).observe(element, { subtree: true, characterData: true })
  })
  await page.keyboard.press('Space')
  await page.waitForFunction(() => window.positions.some(p => p[1] > 2.4))
  await page.waitForFunction(() => window.positions.at(-1)[1] < 1.8)
  console.log('Jump and landing', await page.evaluate(() => window.positions))

  async function walk(key, duration, sprint = false) {
    const from = await getPosition()
    if (sprint) await page.keyboard.down('Shift')
    await page.keyboard.down(key)
    await page.waitForTimeout(duration)
    await page.keyboard.up(key)
    if (sprint) await page.keyboard.up('Shift')
    await page.waitForTimeout(350)
    const to = await getPosition()
    console.log(key,sprint ? 'sprint' : 'walk',from,'to',to)
    return { dx: to[0] - from[0], dz: to[2] - from[2] }
  }
  const left = await walk('a',500)
  assert.ok(left.dx < -1)
  assert.ok((await walk('d',500)).dx > 1)
  assert.ok((await walk('s',600)).dz > 1)
  const forward = await walk('w',600)
  assert.ok(forward.dz < -1)
  const sprint = await walk('w',600,true)
  assert.ok(sprint.dz < forward.dz - .5)
  await walk('w',1850,true)
  const samples = await page.evaluate(() => window.positions)
  // A sprint toward the spawn building should slide along its west face.
  const beside = samples.filter(p => p[2] >= 8 && p[2] <= 14)
  console.log('Along facade',beside)
  assert.ok(beside.length && beside.every(p => p[0] <= 6.2))
  const heading = () => page.locator('.map path').getAttribute('transform')
  const yaw = await heading()
  await page.mouse.move(170,160)
  await page.mouse.move(300,185)
  await page.waitForTimeout(600)
  assert.notEqual(await heading(),yaw)
  await page.keyboard.press('Escape')
  await button('Resume').waitFor()
  await locked(false)
  await choose('Ultra')
  await start('Resume')
  await page.waitForTimeout(1200)
  assert.equal((await snapshot('Ultra')).width,1440)
  await page.keyboard.press('Escape')
  await choose('Medium')
  await start('Resume')
  await page.waitForTimeout(1300)
  assert.equal((await snapshot('Medium')).width,816)
  await page.keyboard.press('Escape')
  await button('Main menu').click()
  await page.waitForTimeout(1000)
  await choose('Low')
  await start('Enter world')
  await page.waitForTimeout(1400)
  assert.deepEqual(await getPosition(),spawn)
  const reentry = await snapshot('Low after re-entry')
  assert.equal(reentry.buffers, low.buffers)
  assert.equal(reentry.textures, low.textures)
  assert.ok(reentry.contextsLost > 0)
  await page.evaluate(() => {
    document.getElementById('root').requestPointerLock = () => Promise.reject(new Error('Denied'))
    document.exitPointerLock()
  })
  await button('Resume').click()
  await page.getByText('Drag to look').waitFor()
  const initial = await heading()
  await page.mouse.down()
  await page.mouse.move(600,350)
  await page.mouse.up()
  await page.waitForTimeout(500)
  assert.notEqual(await heading(), initial)
  await page.keyboard.press('Escape')
  await button('Resume').waitFor()
  assert.deepEqual(errors, [])

  // Simulate loss only after completing the normal play path.
  await page.evaluate(() => {
    const gl = document.querySelector('canvas').getContext('webgl2')
    gl.getExtension('WEBGL_lose_context').loseContext()
  })
  await page.getByText('City unavailable').waitFor()
  await button('Reload').click()
  await button('Enter world').waitFor()
  console.log('Browser checks passed')
} finally {
  await browser?.close()
  await server.close()
}
