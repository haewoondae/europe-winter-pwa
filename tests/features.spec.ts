import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { expect, test } from '@playwright/test'

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMB/6Xy2O8AAAAASUVORK5CYII=', 'base64')
const pdf = makeTestPdf()

function makeTestPdf() {
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 100 100] /Resources <<>> /Contents 4 0 R >>',
    '<< /Length 0 >>\nstream\n\nendstream',
  ]
  let body = '%PDF-1.4\n'
  const offsets = objects.map((value, index) => {
    const offset = body.length
    body += `${index + 1} 0 obj\n${value}\nendobj\n`
    return offset
  })
  return Buffer.from(body + `xref\n0 5\n0000000000 65535 f \n${offsets.map((n) =>
    `${String(n).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n${body.length}\n%%EOF\n`)
}

test('오프라인에서 지출과 준비물, 일정 변경을 저장하고 새로고침 후 유지한다', async ({ page, context }) => {
  await page.goto('./#/?day=5')
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true)
  await context.setOffline(true)

  await page.getByRole('link', { name: '설정' }).click()
  await page.getByLabel('1 EUR당 원화').fill('1600')
  await page.getByRole('button', { name: '기본 환율 저장' }).click()
  await expect(page.getByText('기본 환율을 저장했어요.')).toBeVisible()
  await page.getByRole('link', { name: '가계부' }).click()
  await page.getByLabel('지출 이름').fill('테스트 커피')
  await page.getByLabel('금액', { exact: true }).fill('12.50')
  await page.getByRole('button', { name: '지출 저장' }).click()
  await expect(page.getByRole('region', { name: '지출 합계' }).getByText('20,000원', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: '테스트 커피 수정' }).click()
  const edit = page.locator('form').filter({ has: page.getByRole('heading', { name: '지출 수정' }) })
  await edit.getByLabel('금액', { exact: true }).fill('13')
  await edit.getByRole('button', { name: '지출 저장' }).click()
  await expect(page.getByRole('region', { name: '지출 합계' }).getByText('20,800원', { exact: true })).toBeVisible()

  await page.getByRole('link', { name: '준비물' }).click()
  await page.getByLabel('새 준비물').fill('예비 장갑')
  await page.getByRole('button', { name: '준비물 추가' }).click()
  await page.getByRole('checkbox', { name: '예비 장갑' }).click()
  await expect(page.getByRole('checkbox', { name: '예비 장갑' })).toBeChecked()
  await page.reload()
  await expect(page.getByRole('checkbox', { name: '예비 장갑' })).toBeChecked()

  await page.getByRole('link', { name: '일정', exact: true }).click()
  const train = page.locator('#schedule-train-florence')
  await train.getByText('일정 상세').click()
  await train.getByRole('button', { name: '일정 수정' }).click()
  await train.getByLabel('일정 제목').fill('로마 → 피렌체 기차')
  await train.getByLabel('시작 시간').fill('10:30')
  await train.getByLabel('종료 시간').fill('12:00')
  await train.getByLabel('예약 상태').selectOption('confirmed')
  await train.getByLabel('일정 메모').fill('테스트 환승 메모')
  await train.getByRole('button', { name: '저장', exact: true }).click()
  await expect(train.getByText('테스트 환승 메모')).toBeVisible()
  await page.reload()
  await expect(train.getByText('확정', { exact: true })).toBeVisible()
  await expect(train.getByRole('heading', { name: '로마 → 피렌체 기차' })).toBeVisible()
  await expect(train.getByText('10:30–12:00')).toBeVisible()
  await train.getByText('일정 상세').click()
  await expect(train.getByText('테스트 환승 메모')).toBeVisible()
  await expect(page.getByRole('link', { name: '백업 권장' })).toBeVisible()

  await page.getByRole('link', { name: '가계부' }).click()
  await expect(page.getByText('테스트 커피')).toBeVisible()
  await page.getByRole('button', { name: '테스트 커피 삭제' }).click()
  await expect(page.getByText('테스트 커피')).toHaveCount(0)
  await page.getByRole('link', { name: '준비물' }).click()
  await page.getByRole('button', { name: '예비 장갑 삭제' }).click()
  await expect(page.getByRole('checkbox', { name: '예비 장갑' })).toHaveCount(0)
})

test('오프라인 첨부파일을 열고 JSON으로 다른 저장소에 복원한다', async ({ page, context, browser }, testInfo) => {
  await page.goto('./#/?day=1')
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true)
  await context.setOffline(true)
  await page.getByRole('link', { name: '바우처' }).click()
  const voucher = page.locator('li').filter({ has: page.getByRole('heading', { name: '인천 → 헬싱키', exact: true }) })
  await voucher.getByText('예약 코드 · 첨부파일').click()
  await voucher.getByRole('button', { name: '예약 정보 수정' }).click()
  await voucher.getByLabel('예약번호').fill('TEST-BOOKING')
  await voucher.getByLabel('체크인 코드').fill('TEST-CODE')
  await voucher.getByRole('button', { name: '저장', exact: true }).click()
  await voucher.getByLabel('PDF 또는 이미지').setInputFiles([
    { name: 'test-voucher.pdf', mimeType: 'application/pdf', buffer: pdf },
    { name: 'test-image.png', mimeType: 'image/png', buffer: png },
  ])
  await voucher.getByRole('button', { name: '파일 첨부' }).click()
  await expect(voucher.getByText('파일 2개를 저장했어요.')).toBeVisible()
  await page.reload()
  await voucher.getByText('예약 코드 · 첨부파일').click()
  await expect(voucher.getByText('TEST-BOOKING')).toBeVisible()
  await voucher.getByRole('button', { name: '사진 보기' }).click()
  const image = voucher.getByRole('img', { name: 'test-image.png' })
  await expect(image).toBeVisible()
  await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBe(1)
  const link = voucher.getByRole('link', { name: 'PDF 열기' })
  await expect(link).toHaveAttribute('href', /^blob:/)
  const pdfBytes = await link.evaluate(async (anchor: HTMLAnchorElement) => [...new Uint8Array(await (await fetch(anchor.href)).arrayBuffer())])
  expect(Buffer.from(pdfBytes)).toEqual(pdf)

  await page.getByRole('link', { name: '설정' }).click()
  const jsonDownload = page.waitForEvent('download')
  await page.getByRole('button', { name: 'JSON 백업 저장' }).click()
  const jsonPath = testInfo.outputPath('backup.json')
  await (await jsonDownload).saveAs(jsonPath)
  const backup = JSON.parse(await readFile(jsonPath, 'utf8'))
  expect(backup.attachments.map(({ name }: { name: string }) => name).sort()).toEqual(['test-image.png', 'test-voucher.pdf'])
  await expect(page.getByRole('link', { name: '백업 권장' })).toHaveCount(0)

  const emergencyDownload = page.waitForEvent('download')
  await page.getByRole('button', { name: '비상용 HTML 저장' }).click()
  const emergencyPath = testInfo.outputPath('emergency.html')
  await (await emergencyDownload).saveAs(emergencyPath)
  const emergencyPage = await context.newPage()
  await emergencyPage.goto(pathToFileURL(emergencyPath).href)
  await expect(emergencyPage.getByText('TEST-CODE')).toBeVisible()
  await expect(emergencyPage.getByRole('link', { name: '112', exact: true })).toHaveAttribute('href', 'tel:112')
  await emergencyPage.close()

  const fresh = await browser.newContext({ baseURL: 'http://127.0.0.1:4173/' })
  try {
    const restored = await fresh.newPage()
    await restored.goto('./#/settings')
    await restored.getByLabel('가져오기 방식').selectOption('replace')
    await restored.getByLabel('백업 또는 가계부 파일').setInputFiles(jsonPath)
    await restored.getByRole('button', { name: '파일 가져오기' }).click()
    await expect(restored.getByText('여행 데이터를 가져왔어요.')).toBeVisible()
    await restored.getByLabel('가져오기 방식').selectOption('replace')
    await restored.getByLabel('백업 또는 가계부 파일').setInputFiles({
      name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ ...backup, version: 2 })),
    })
    await restored.getByRole('button', { name: '파일 가져오기' }).click()
    await expect(restored.getByRole('alert')).toContainText('스키마 버전')
    await restored.getByRole('link', { name: '바우처' }).click()
    const restoredVoucher = restored.locator('li').filter({ has: restored.getByRole('heading', { name: '인천 → 헬싱키', exact: true }) })
    await restoredVoucher.getByText('예약 코드 · 첨부파일').click()
    await expect(restoredVoucher.getByText('TEST-BOOKING')).toBeVisible()
    await expect(restoredVoucher.getByText('test-voucher.pdf')).toBeVisible()
  } finally {
    await fresh.close()
  }
})

test('기존 1차 버전 IndexedDB의 일정은 유지되고 새 데이터가 추가된다', async ({ page }) => {
  await page.route('**/migration-setup.html', (route) => route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Setup</title>' }))
  await page.goto('./migration-setup.html')
  await page.evaluate(() => new Promise<void>((resolve, reject) => {
    const request = indexedDB.open('europe-winter-pwa', 10)
    request.onupgradeneeded = () => {
      const store = request.result.createObjectStore('schedule', { keyPath: 'id' })
      store.createIndex('day', 'day')
      store.put({ id: 'old-trip-v1', day: 1, date: '2026-12-09', type: 'flight', title: '이전 버전에서 보존된 일정',
        city: '인천', status: 'confirmed', order: 0, updatedAt: 1 })
      store.put({ id: 'rome-in', day: 2, date: '2026-12-10', type: 'lodging', title: '로마 숙소 체크인',
        city: '로마', status: 'confirmed', order: 1, updatedAt: 1, memo: '기존 로마 메모' })
      store.put({ id: 'florence-in', day: 5, date: '2026-12-13', type: 'lodging', title: '직접 바꾼 숙소명',
        city: '피렌체', status: 'confirmed', order: 2, updatedAt: 1 })
    }
    request.onsuccess = () => { request.result.close(); resolve() }
    request.onerror = () => reject(request.error)
  }))
  await page.goto('./#/?day=1')
  await expect(page.getByRole('heading', { name: '이전 버전에서 보존된 일정' })).toBeVisible()
  await page.goto('./#/?day=2')
  const hotel = page.locator('#schedule-rome-in')
  await expect(hotel.getByRole('heading', { name: '로마헬로 체크인' })).toBeVisible()
  await expect(hotel.getByRole('link', { name: 'Google 지도에서 장소 보기' })).toHaveAttribute('href',
    'https://www.google.com/maps/search/?api=1&query=The+RomeHello+Rome')
  await hotel.getByText('일정 상세').click()
  await expect(hotel.getByText('기존 로마 메모')).toBeVisible()
  await page.goto('./#/?day=5')
  await expect(page.getByRole('heading', { name: '직접 바꾼 숙소명' })).toBeVisible()
  await page.getByRole('link', { name: '가계부' }).click()
  await expect(page.getByText('VR 헬싱키 → 로바니에미')).toBeVisible()
  await page.getByRole('link', { name: '준비물' }).click()
  await expect(page.getByRole('checkbox', { name: '여권(유효기간 6개월 이상 권장)과 사본' })).toBeVisible()
})

test('가계부 CSV를 병합하고 예약 전용 파일은 검증 후 반영한다', async ({ page }, testInfo) => {
  await page.goto('./#/settings')
  const filePicker = page.getByLabel('백업 또는 가계부 파일')
  const apply = page.getByRole('button', { name: '파일 가져오기' })
  await filePicker.setInputFiles({
    name: 'test-ledger.csv', mimeType: 'text/csv', buffer: Buffer.from(
      'date,title,category,currency,amount,rate,paymentStatus,refundPolicy,note\n2026-12-16,"테스트 버스, 환승",transport,KRW,5000,,paid,na,"메모, 보존"',
    ),
  })
  await apply.click()
  await expect(page.getByText('CSV 지출 1건을 읽었어요.')).toBeVisible()
  const csvDownload = page.waitForEvent('download')
  await page.getByRole('button', { name: '가계부 CSV 저장' }).click()
  const csvPath = testInfo.outputPath('ledger.csv')
  await (await csvDownload).saveAs(csvPath)
  expect(await readFile(csvPath, 'utf8')).toContain('"테스트 버스, 환승"')

  const privateFile = (bookings: { scheduleId: string, refCode: string }[]) => ({
    name: 'private-data.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ format: 'europe-winter-private', version: 1, bookings })),
  })
  await filePicker.setInputFiles(privateFile([{ scheduleId: 'flight-out', refCode: 'ROLLBACK-TEST' }, { scheduleId: 'missing', refCode: 'TEST' }]))
  await apply.click()
  await expect(page.getByRole('alert')).toContainText('예약 항목')
  await page.getByRole('link', { name: '바우처' }).click()
  const voucher = page.locator('li').filter({ has: page.getByRole('heading', { name: '인천 → 헬싱키', exact: true }) })
  await voucher.getByText('예약 코드 · 첨부파일').click()
  await expect(voucher.getByText('등록된 예약 코드가 없어요.')).toBeVisible()

  await page.getByRole('link', { name: '설정' }).click()
  await filePicker.setInputFiles(privateFile([{ scheduleId: 'flight-out', refCode: 'IMPORT-TEST' }]))
  await apply.click()
  await expect(page.getByText('예약 정보 1건을 가져왔어요.')).toBeVisible()
  await page.getByRole('link', { name: '바우처' }).click()
  await voucher.getByText('예약 코드 · 첨부파일').click()
  await expect(voucher.getByText('IMPORT-TEST')).toBeVisible()
})
