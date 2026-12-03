import { spawn } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import process from 'node:process'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const supplied = process.env.README_SCREENSHOT_BASE_URL
const base = new URL(supplied || 'http://127.0.0.1:3839/')
const output = resolve(process.env.README_SCREENSHOT_OUTPUT_DIR || 'artifacts/readme')
const loopback = ['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname)
if (!(base.protocol === 'https:' || (base.protocol === 'http:' && loopback)) || base.username || base.password) {
  throw new Error('Use an HTTPS site URL or a local HTTP server without credentials.')
}

const proxyURL = !loopback && process.env.HTTPS_PROXY ? new URL(process.env.HTTPS_PROXY) : undefined
const proxy = proxyURL
  ? {
      server: proxyURL.origin,
      username: proxyURL.username ? decodeURIComponent(proxyURL.username) : undefined,
      password: proxyURL.password ? decodeURIComponent(proxyURL.password) : undefined,
    }
  : undefined

const variants = [
  { file: 'home-desktop.jpg', viewport: { width: 1440, height: 900 }, isMobile: false },
  { file: 'home-mobile.jpg', viewport: { width: 390, height: 844 }, isMobile: true },
]

let server
let browser
try {
  if (!supplied) {
    const nuxtBin = fileURLToPath(new URL('./bin/nuxt.mjs', import.meta.resolve('nuxt/package.json')))
    server = spawn(process.execPath, [nuxtBin, 'dev', '--host', '127.0.0.1', '--port', '3839', '--no-fork'], {
      stdio: 'inherit',
      env: { ...process.env, NUXT_DEVTOOLS_ENABLED: 'false' },
    })
    let spawnError
    server.on('error', (error) => {
      spawnError = error
    })
    let lastError
    for (let attempt = 0; attempt < 90; attempt++) {
      if (spawnError) {
        throw spawnError
      }
      if (server.exitCode !== null || server.signalCode !== null) {
        throw new Error('The local Nuxt server exited before screenshots could start.')
      }
      try {
        const response = await fetch(base, { signal: AbortSignal.timeout(2000) })
        if (response.ok) {
          break
        }
        lastError = new Error(`The local site returned ${response.status}.`)
      }
      catch (error) {
        lastError = error
      }
      if (attempt === 89) {
        throw lastError
      }
      await delay(500)
    }
  }

  await mkdir(output, { recursive: true })
  browser = await chromium.launch({ executablePath: process.env.README_SCREENSHOT_CHROMIUM_PATH || undefined, proxy })
  for (const { file, viewport, isMobile } of variants) {
    const context = await browser.newContext({
      viewport,
      isMobile,
      hasTouch: isMobile,
      deviceScaleFactor: 1,
      locale: 'de-DE',
      timezoneId: 'Europe/Berlin',
      colorScheme: 'light',
      reducedMotion: 'reduce',
      serviceWorkers: 'block',
    })
    try {
      const page = await context.newPage()
      const response = await page.goto(base.href, { waitUntil: 'domcontentloaded' })
      if (!response?.ok()) {
        throw new Error(`Site navigation failed: ${response?.status() ?? 'no response'}`)
      }
      await page.getByRole('heading', { name: 'Herzlich Willkommen!', exact: true }).waitFor()
      await page.waitForFunction(() => {
        const hero = document.querySelector('main img')
        return hero instanceof HTMLImageElement && hero.complete && hero.naturalWidth > 0
      })
      await page.evaluate(() => document.fonts.ready.then(() => undefined))
      await page.screenshot({ path: resolve(output, file), quality: 92, animations: 'disabled', caret: 'hide' })
    }
    finally {
      await context.close()
    }
  }
  console.info(`Saved the real site screenshots to ${output}`)
}
finally {
  await browser?.close()
  server?.kill()
}
