import Papa from 'papaparse'
import { z } from 'zod'
import { base64ToBlob, blobToBase64, detectAttachment } from './attachments'
import { changeData, db } from './db'
import { attachmentLimit, attachmentMetadata, expenseSchema, checklistSchema, scheduleSchema, toKrw, type Attachment } from './models'

const backupFormat = 'europe-winter-pwa'
const backupSchema = z.object({
  format: z.literal(backupFormat),
  version: z.literal(1),
  exportedAt: z.iso.datetime(),
  schedule: z.array(scheduleSchema),
  expenses: z.array(expenseSchema),
  checklist: z.array(checklistSchema),
  attachments: z.array(attachmentMetadata.extend({ data: z.string().min(4).max(Math.ceil(attachmentLimit / 3) * 4) })),
  defaultRate: z.number().positive().max(1e6).optional(),
})

const booking = z.object({
  scheduleId: z.string().min(1).max(128),
  refCode: z.string().max(160).optional(),
  checkInCode: z.string().max(160).optional(),
}).refine((item) => item.refCode !== undefined || item.checkInCode !== undefined)

const privateSchema = z.object({
  format: z.literal('europe-winter-private'),
  version: z.literal(1),
  bookings: z.array(booking),
})

export type BackupMode = 'merge' | 'replace'

export async function makeBackup() {
  const snapshot = await db.transaction('r', db.tables, async () => ({
    schedule: await db.schedule.toArray(),
    expenses: await db.expenses.toArray(),
    checklist: await db.checklist.toArray(),
    attachments: await db.attachments.toArray(),
    defaultRate: (await db.settings.get('defaultRate'))?.value,
    revision: (await db.settings.get('revision'))?.value ?? 0,
  }))
  const { revision, attachments, ...records } = snapshot
  const data: z.infer<typeof backupSchema> = {
    format: backupFormat,
    version: 1,
    exportedAt: new Date().toISOString(),
    ...records,
    attachments: await Promise.all(attachments.map(async ({ blob, ...metadata }) => ({
      ...metadata, data: await blobToBase64(blob),
    }))),
  }
  return { file: new File([JSON.stringify(data)], `europe-winter-backup-${data.exportedAt.slice(0, 10)}.json`, {
    type: 'application/json',
  }), revision }
}

export function markBackup(revision: number) {
  return db.transaction('rw', db.settings, async () => {
    const previous = (await db.settings.get('backupRevision'))?.value ?? -1
    if (revision < previous) return
    await db.settings.bulkPut([
      { key: 'backupRevision', value: revision },
      { key: 'lastBackupAt', value: Date.now() },
    ])
  })
}

export async function importJson(text: string, mode: BackupMode) {
  const raw: unknown = JSON.parse(text)
  const privateFile = privateSchema.safeParse(raw)
  if (privateFile.success) {
    if (mode !== 'merge') throw new Error('BookingMergeOnly')
    const bookings = privateFile.data.bookings
    ensureUnique(bookings.map(({ scheduleId }) => scheduleId))
    await changeData(async () => {
      for (const { scheduleId, refCode, checkInCode } of bookings) {
        const updated = await db.schedule.update(scheduleId, {
          ...(refCode !== undefined && { refCode }),
          ...(checkInCode !== undefined && { checkInCode }),
          updatedAt: Date.now(),
        })
        if (!updated) throw new Error('MissingSchedule')
      }
    })
    return `예약 정보 ${bookings.length}건을 가져왔어요.`
  }

  const data = backupSchema.parse(raw)
  for (const records of [data.schedule, data.expenses, data.checklist, data.attachments]) {
    ensureUnique(records.map(({ id }) => id))
  }
  const attachments: Attachment[] = []
  for (const { data: encoded, ...metadata } of data.attachments) {
    const blob = base64ToBlob(encoded, metadata.mime)
    if (await detectAttachment(blob) !== metadata.mime) throw new Error('InvalidAttachment')
    attachments.push({ ...metadata, blob })
  }
  const expenses = data.expenses.map((item) => ({ ...item, krwAmount: toKrw(item) }))
  await changeData(async () => {
    if (mode === 'replace') {
      for (const table of [db.schedule, db.expenses, db.checklist, db.attachments]) await table.clear()
      await db.settings.delete('defaultRate')
    }
    await mergeRecords(db.schedule, data.schedule)
    await mergeRecords(db.expenses, expenses)
    await mergeRecords(db.checklist, data.checklist)
    const scheduleIds = new Set((await db.schedule.toArray()).map(({ id }) => id))
    if (attachments.some(({ scheduleId }) => !scheduleIds.has(scheduleId))) throw new Error('MissingSchedule')
    await mergeRecords(db.attachments, attachments)
    if (data.defaultRate !== undefined) await db.settings.put({ key: 'defaultRate', value: data.defaultRate })
  })
  return '여행 데이터를 가져왔어요.'
}

function ensureUnique(ids: string[]) {
  if (new Set(ids).size !== ids.length) throw new Error('DuplicateRecords')
}

async function mergeRecords<T extends { id: string, updatedAt: number }>(table: {
  bulkGet: (ids: string[]) => Promise<(T | undefined)[]>,
  bulkPut: (items: T[]) => Promise<unknown>,
}, incoming: T[]) {
  if (!incoming.length) return
  const current = await table.bulkGet(incoming.map(({ id }) => id))
  await table.bulkPut(incoming.filter(({ updatedAt }, index) => !current[index] || updatedAt > current[index]!.updatedAt))
}

const csvColumns = ['id', 'date', 'title', 'category', 'currency', 'amount', 'rate',
  'krwAmount', 'paymentStatus', 'paymentMethod', 'refundPolicy', 'note', 'updatedAt']

export async function makeExpenseCsv() {
  const items = await db.expenses.orderBy('date').toArray()
  const csv = Papa.unparse(items, { columns: csvColumns, escapeFormulae: true })
  return new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' })
}

export async function importExpenseCsv(text: string) {
  const result = Papa.parse<Record<string, string>>(text.replace(/^\ufeff/, ''), { header: true, skipEmptyLines: 'greedy' })
  if (result.errors.length || !result.data.length) throw new Error('InvalidCsv')
  const incoming = result.data.map((row) => {
    const item = expenseSchema.parse({
      ...row,
      id: row.id?.trim() || crypto.randomUUID(),
      title: row.title?.replace(/^'(?=[=+\-@\t\r])/, ''),
      note: row.note?.replace(/^'(?=[=+\-@\t\r])/, '') || undefined,
      amount: Number(row.amount),
      rate: row.rate?.trim() ? Number(row.rate) : undefined,
      paymentMethod: row.paymentMethod === 'cash' ? 'cash' : row.paymentMethod === 'card' ? 'card' : undefined,
      krwAmount: null,
      updatedAt: row.updatedAt?.trim() ? Number(row.updatedAt) : Date.now(),
    })
    return { ...item, krwAmount: toKrw(item) }
  })
  ensureUnique(incoming.map(({ id }) => id))
  await changeData(() => mergeRecords(db.expenses, incoming))
  return `CSV 지출 ${incoming.length}건을 읽었어요.`
}
