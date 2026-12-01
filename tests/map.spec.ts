import { expect, test } from '@playwright/test'

test('헬싱키 지도를 저장하고 오프라인에서 타일과 지명을 렌더링한다', async ({ page, context }) => {
  test.setTimeout(60_000)
  await page.goto('./#/map?day=13')
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true)
  await page.getByRole('button', { name: '오프라인 지도 받기' }).click()
  await expect(page.getByText('오프라인 지도 저장됨')).toBeVisible({ timeout: 30_000 })
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByText('오프라인 지도 저장됨')).toBeVisible()
  const map = page.getByRole('region', { name: '헬싱키 지도' })
  const rendered = map.locator('[data-tiles]')
  await expect(rendered).toHaveAttribute('data-tiles', /^[1-9]\d*$/, { timeout: 30_000 })
  await expect(rendered).toHaveAttribute('data-labels', /^[1-9]\d*$/)
  const range = await page.evaluate(async () => {
    const response = await fetch('./maps/helsinki.pmtiles?build=20261130', { headers: { Range: 'bytes=0-7' } })
    return { status: response.status, header: await response.text() }
  })
  expect(range.status).toBe(206)
  expect(range.header.startsWith('PMTiles')).toBe(true)
  await map.getByRole('button', { name: /Helsinki Central Railway Station/ }).click()
  await expect(page.locator('#schedule-train-hel')).toBeFocused()
})

test('나머지 네 도시의 지도를 받아 오프라인에서 전환한다', async ({ page, context }) => {
  test.setTimeout(100_000)
  const cities = [
    ['rome', '로마'], ['florence', '피렌체'], ['milan', '밀라노'], ['rovaniemi', '로바니에미'],
  ] as const
  await page.goto('./#/map?day=5')
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true)
  const picker = page.getByLabel('지도 도시')
  for (const [id] of cities) {
    await picker.selectOption(id)
    await page.getByRole('button', { name: '오프라인 지도 받기' }).click()
    await expect(page.getByText('오프라인 지도 저장됨')).toBeVisible({ timeout: 20_000 })
  }
  await context.setOffline(true)
  await page.reload()
  for (const [id, label] of cities) {
    await picker.selectOption(id)
    const map = page.getByRole('region', { name: `${label} 지도` })
    const rendered = map.locator('[data-tiles]')
    await expect(rendered).toHaveAttribute('data-tiles', /^[1-9]\d*$/, { timeout: 15_000 })
    await expect(rendered).toHaveAttribute('data-labels', /^[1-9]\d*$/)
  }
})
