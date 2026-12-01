import { expect, test } from '@playwright/test'

test('선택한 날짜에 오프라인으로 새 일정을 추가한다', async ({ page, context }) => {
  await page.goto('./#/?day=3')
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true)
  await context.setOffline(true)
  await page.getByRole('button', { name: '+ 일정 추가' }).click()
  const form = page.getByRole('form', { name: '새 일정 추가' })
  await form.getByLabel('일정 제목').fill('로마 저녁 식사')
  await form.getByLabel('일정 유형').selectOption('meal')
  await form.getByLabel('시작 시간').fill('19:30')
  await form.getByRole('button', { name: '저장', exact: true }).click()
  const card = page.getByRole('article').filter({ has: page.getByRole('heading', { name: '로마 저녁 식사' }) })
  await expect(card.getByText('19:30')).toBeVisible()
  await page.reload()
  await expect(card).toBeVisible()
  const place = new URL((await card.getByRole('link', { name: 'Google 지도에서 장소 보기' }).getAttribute('href'))!)
  expect(place.searchParams.get('query')).toBe('로마 저녁 식사 로마')
  await page.goto('./#/?day=4')
  await expect(page.getByRole('heading', { name: '로마 저녁 식사' })).toHaveCount(0)
})

test('날짜 선택으로 해당 날짜만 보이고 도시 이동 순서를 유지한다', async ({ page }) => {
  await page.goto('./#/?day=2')
  const timeline = page.getByRole('region', { name: /12월 \d+일/ })

  await expect(page.getByRole('button', { name: /^Day \d+, 12월/ })).toHaveCount(15)
  await expect(timeline.getByText('12/10–13 · 3박')).toBeVisible()

  await page.getByRole('button', { name: 'Day 5, 12월 13일' }).click()
  await expect(timeline.getByRole('heading', { level: 3 })).toHaveText([
    '로마헬로 체크아웃',
    '로마 → 피렌체',
    '리사 하우스 체크인',
  ])
  await expect(timeline.getByText('12/13–16 · 3박')).toBeVisible()
  await expect(timeline.getByText('로마 숙소 체크인')).toHaveCount(0)

  await page.getByLabel('날짜 바로 선택').selectOption('8')
  await expect(timeline.getByRole('heading', { level: 3 })).toHaveText([
    '리사 하우스 체크아웃',
    '피렌체 → 밀라노',
    '밀라노 숙소 체크인',
  ])
  await expect(timeline.getByText('12/16–17 · 1박')).toBeVisible()

  await page.getByRole('button', { name: /긴급 확인/ }).click()
  await expect(timeline.getByRole('heading', { name: '로바니에미 숙소 예약 필요' })).toBeVisible()
  await page.getByLabel('날짜 바로 선택').selectOption('15')
  await expect(timeline.getByRole('heading', { name: '인천 도착' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
})

test('서비스 워커 설치 후 오프라인 새로고침과 탭 전환이 된다', async ({ page, context }) => {
  await page.goto('./#/?day=8')
  await expect(page.getByRole('heading', { name: '피렌체 → 밀라노' })).toBeVisible()
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true)

  await context.setOffline(true)
  const response = await page.reload()
  expect(response?.fromServiceWorker()).toBe(true)
  await expect(page.getByRole('status').filter({ hasText: /^오프라인$/ })).toBeVisible()
  await expect(page.getByRole('heading', { name: '피렌체 → 밀라노' })).toBeVisible()
  await page.getByRole('link', { name: '바우처' }).click()
  await expect(page.getByRole('heading', { name: '밀라노 → 헬싱키' })).toBeVisible()
  await page.getByRole('link', { name: '일정' }).click()
  await expect(page.getByRole('button', { name: 'Day 8, 12월 16일', pressed: true })).toBeVisible()
  await page.getByRole('button', { name: 'Day 9, 12월 17일' }).click()
  await expect(page.getByRole('heading', { name: '밀라노 → 헬싱키' })).toBeVisible()
})

test('PWA 매니페스트와 설치 조건을 확인한다', async ({ page, context }) => {
  await page.goto('./')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  const manifestResponse = await page.request.get('./manifest.webmanifest')
  expect(manifestResponse.ok()).toBe(true)
  const manifest = await manifestResponse.json()
  expect(manifest.display).toBe('standalone')
  expect(manifest.icons.map((icon: { sizes: string }) => icon.sizes)).toEqual(
    expect.arrayContaining(['192x192', '512x512']),
  )
  for (const icon of manifest.icons) {
    expect((await page.request.get(icon.src)).ok()).toBe(true)
  }
  const browserSession = await context.newCDPSession(page)
  const { installabilityErrors } = await browserSession.send('Page.getInstallabilityErrors')
  expect(installabilityErrors.filter(({ errorId }) => errorId !== 'in-incognito')).toEqual([])
})
