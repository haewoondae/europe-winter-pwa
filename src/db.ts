import Dexie, { type EntityTable, type Table } from 'dexie'
import { type Attachment, type ChecklistItem, type Expense } from './models'
import { packingItems } from './packing'
import { scheduleSeed, type ScheduleItem } from './trip'

interface Setting {
  key: string
  value: number
}

export const db = new Dexie('europe-winter-pwa') as Dexie & {
  schedule: EntityTable<ScheduleItem, 'id'>
  expenses: EntityTable<Expense, 'id'>
  checklist: EntityTable<ChecklistItem, 'id'>
  attachments: EntityTable<Attachment, 'id'>
  settings: EntityTable<Setting, 'key'>
}

db.version(1).stores({ schedule: 'id, day' })
db.version(2).stores({
  expenses: 'id, date',
  checklist: 'id, group',
  attachments: 'id, scheduleId',
  settings: 'key',
}).upgrade((transaction) => seedLists(transaction.table('expenses'), transaction.table('checklist')))

db.version(3).stores({}).upgrade(async (transaction) => {
  const schedule = transaction.table<ScheduleItem, string>('schedule')
  const oldTitles: Record<string, string> = {
    'rome-in': '로마 숙소 체크인', 'rome-out': '로마 숙소 체크아웃',
    'florence-in': '피렌체 숙소 체크인', 'florence-out': '피렌체 숙소 체크아웃',
  }
  for (const { id, title } of scheduleSeed) {
    if (oldTitles[id] && (await schedule.get(id))?.title === oldTitles[id]) {
      await schedule.update(id, { title })
    }
  }
})

db.version(4).stores({}).upgrade(async (transaction) => {
  const checklist = transaction.table<ChecklistItem, string>('checklist')
  const existing = await checklist.toArray()
  const texts = new Set(existing.map((item) => item.text.trim()))
  await checklist.bulkAdd(packingItems.filter((item) => !texts.has(item.text)))
})

// 숙소 일정은 예약이 끝날 때마다 바뀌므로, 저장된 일정 행의 제목·안내·상태를 시드에 맞춰 갱신한다.
const lodgingIds = new Set([
  'rome-in', 'rome-out', 'florence-in', 'florence-out',
  'milan-in', 'milan-out', 'rov-gap', 'hel-in', 'hel-out',
])

async function refreshLodging(schedule: Table<ScheduleItem, string>) {
  for (const { id, title, detail, status } of scheduleSeed) {
    if (!lodgingIds.has(id) || !(await schedule.get(id))) continue
    await schedule.update(id, { title, detail, status, updatedAt: Date.now() })
  }
}

db.version(5).stores({}).upgrade((transaction) => refreshLodging(transaction.table<ScheduleItem, string>('schedule')))
// v5를 먼저 받은 기기에도 주소·객실 안내까지 포함한 문구가 들어가도록 한 번 더 맞춘다.
db.version(6).stores({}).upgrade((transaction) => refreshLodging(transaction.table<ScheduleItem, string>('schedule')))

db.on('populate', async () => {
  await db.schedule.bulkAdd(scheduleSeed)
  await seedLists(db.expenses, db.checklist)
})

async function seedLists(expenses: typeof db.expenses, checklist: typeof db.checklist) {
  const fixedCosts = [
    { id: 'vr-out', date: '2026-12-18', title: 'VR 헬싱키 → 로바니에미', category: 'train', amount: 102.60 },
    { id: 'vr-back', date: '2026-12-21', title: 'VR 로바니에미 → 헬싱키', category: 'train', amount: 65 },
    { id: 'koti-1', date: '2026-12-18', title: 'Hostel Café Koti 첫 숙박', category: 'lodging', amount: 55.80 },
    { id: 'koti-2', date: '2026-12-20', title: 'Hostel Café Koti 두 번째 숙박', category: 'lodging', amount: 55.80 },
  ] as const
  await expenses.bulkAdd(fixedCosts.map((expense) => ({
    ...expense, currency: 'EUR', paymentStatus: 'paid', krwAmount: null, updatedAt: 0,
    refundPolicy: expense.category === 'lodging' ? 'nonrefundable' : 'na',
  })))
  await checklist.bulkAdd(packingItems)
}

export function changeData<T>(operation: () => Promise<T>) {
  return db.transaction('rw', db.tables, async () => {
    const result = await operation()
    const revision = (await db.settings.get('revision'))?.value ?? 0
    await db.settings.put({ key: 'revision', value: revision + 1 })
    return result
  })
}
