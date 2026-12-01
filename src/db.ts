import Dexie, { type EntityTable } from 'dexie'
import { checklistGroups, type Attachment, type ChecklistItem, type Expense } from './models'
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
  const groups = [['여권', '항공·기차 바우처'], ['충전기', '보조 배터리', '여행용 어댑터'],
    ['방한 장갑', '모자', '기모 양말'], ['슬리퍼', '귀마개', '자물쇠']]
  await checklist.bulkAdd(groups.flatMap((texts, group) => texts.map((text, index) => ({
    id: `packing-${group}-${index}`, group: checklistGroups[group], text, checked: false, updatedAt: 0,
  }))))
}

export function changeData<T>(operation: () => Promise<T>) {
  return db.transaction('rw', db.tables, async () => {
    const result = await operation()
    const revision = (await db.settings.get('revision'))?.value ?? 0
    await db.settings.put({ key: 'revision', value: revision + 1 })
    return result
  })
}
