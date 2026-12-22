import { preview } from 'vite'
import { chromium } from 'playwright-core'
import { mkdir, writeFile } from 'node:fs/promises'

await mkdir('artifacts', { recursive: true })
const server = await preview({ preview: { host: '127.0.0.1', port: 4173 } })
let browser
try {
  browser = await chromium.launch({ channel: 'chrome', headless: true })
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  const url = server.resolvedUrls.local[0]
  await page.goto(url + '?probe')
  const report = await page.evaluate(() => window.probe)
  if (errors.length || report?.triangles !== 12) throw Error(JSON.stringify({ errors, report }))
  report.chrome = browser.version()
  await page.screenshot({ path: 'artifacts/web.png' })
  await page.goto(url)
  page.setDefaultTimeout(5000)
  await page.getByText('预览示例 · 测试叶轮').waitFor()
  await page.screenshot({ path: 'artifacts/viewer.png' })
  if (process.argv.includes('--glb')) {
    await page.locator('#file').setInputFiles('artifacts/blender.glb')
    await page.getByText('blender.glb').waitFor()
    await page.getByText('2.000 × 2.000 × 2.000').waitFor()
    for (const id of ['front','side','top','iso']) await page.click('[data-view='+id+']')
    await page.click('#wire')
    await page.click('#wire')
    await page.click('#light')
    const download = page.waitForEvent('download')
    await page.click('#save')
    await (await download).saveAs('artifacts/export.png')
    report.glb = await page.locator('#stats').textContent()
  }
  if (errors.length) throw Error(errors.join('\n'))
  await writeFile('artifacts/probe.json', JSON.stringify(report, null, 2))
  console.log(report)
} finally {
  await browser?.close()
  await server.close()
}
