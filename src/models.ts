import { z } from 'zod'

export const dateText = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((date) => {
  const parsed = new Date(date)
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date
}, '날짜를 확인해 주세요.')
const timestamp = z.number().int().nonnegative()
const id = z.string().min(1).max(128)

export const categories = {
  flight: '항공', train: '기차', lodging: '숙소', transport: '교통',
  food: '식비', ticket: '입장권', prep: '준비', misc: '기타',
} as const

export const paymentLabels = { paid: '결제 완료', onsite: '현장 결제', planned: '예정' } as const
export const paymentMethods = { card: '카드', cash: '현금' } as const
export type PaymentMethod = keyof typeof paymentMethods
export const refundLabels = { nonrefundable: '환불 불가', freecancel: '무료 취소', na: '해당 없음' } as const
export const checklistGroups = ['방한·컨디션', '상비약·위생', '전자기기', '의류·수면', '수납', '세면·피부', '서류·결제', '기타', '서류', '방한', '호스텔'] as const

export const expenseInput = z.object({
  date: dateText,
  title: z.string().trim().min(1).max(160),
  category: z.enum(['flight', 'train', 'lodging', 'transport', 'food', 'ticket', 'prep', 'misc']),
  currency: z.enum(['EUR', 'KRW']),
  amount: z.number().positive().max(1e9),
  rate: z.number().positive().max(1e6).optional(),
  paymentStatus: z.enum(['paid', 'onsite', 'planned']),
  // 결제수단은 나중에 붙은 필드라 예전 백업·CSV에는 없다. 없으면 카드로 본다.
  paymentMethod: z.enum(['card', 'cash']).optional(),
  refundPolicy: z.enum(['nonrefundable', 'freecancel', 'na']),
  note: z.string().max(2000).optional(),
}).refine(({ currency, amount }) => currency === 'KRW' ? Number.isInteger(amount) : Math.abs(amount * 100 - Math.round(amount * 100)) < 0.0001, {
  message: 'EUR은 소수 둘째 자리, KRW는 정수로 입력해 주세요.',
  path: ['amount'],
})

export const expenseSchema = expenseInput.safeExtend({ id, updatedAt: timestamp, krwAmount: z.number().nonnegative().nullable() })
export type Expense = z.infer<typeof expenseSchema>

export const checklistSchema = z.object({
  id, group: z.enum(checklistGroups), text: z.string().trim().min(1).max(160),
  checked: z.boolean(), updatedAt: timestamp,
})
export type ChecklistItem = z.infer<typeof checklistSchema>

export const mimeTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/gif'] as const
export const attachmentMetadata = z.object({
  id, scheduleId: id, name: z.string().min(1).max(255), mime: z.enum(mimeTypes), updatedAt: timestamp,
})
export type Attachment = z.infer<typeof attachmentMetadata> & { blob: Blob }
export const attachmentLimit = 20 * 1024 * 1024

export const scheduleSchema = z.object({
  id,
  day: z.number().int().min(1).max(15),
  date: dateText,
  title: z.string().min(1).max(160),
  city: z.string().min(1).max(120),
  type: z.enum(['flight', 'train', 'lodging', 'wait', 'sight', 'meal']),
  status: z.enum(['confirmed', 'pending', 'urgent']),
  startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
  endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
  detail: z.string().max(1000).optional(),
  service: z.string().max(100).optional(),
  refCode: z.string().max(160).optional(),
  checkInCode: z.string().max(160).optional(),
  mapUrl: z.url({ protocol: /^https?$/ }).optional(),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
  memo: z.string().max(2000).optional(),
  voucher: z.boolean().optional(),
  order: z.number().int().nonnegative(),
  updatedAt: timestamp,
}).refine(({ day, date, lat, lng }) => date === `2026-12-${String(day + 8).padStart(2, '0')}`
  && (lat === undefined) === (lng === undefined))

export function paymentMethodOf(item: Pick<Expense, 'paymentMethod'>): PaymentMethod {
  return item.paymentMethod === 'cash' ? 'cash' : 'card'
}

export function toKrw({ currency, amount, rate }: Pick<Expense, 'currency' | 'amount' | 'rate'>) {
  if (currency === 'KRW') return amount
  return rate === undefined ? null : Math.round(amount * rate)
}

// 가계부의 유로 계산기가 쓰는 고정 기준 환율. 2026-12 ECB 평균(약 1,435원)을 반올림해
// 1,450원으로 잡았다. 실시간 시세가 아니고, 환전·카드 수수료는 반영하지 않는다.
export const eurKrwRate = 1_450

export function localDate() {
  const date = new Date()
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, '0')).join('-')
}

export const numberFormat = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 })
