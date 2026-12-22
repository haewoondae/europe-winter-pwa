import Dexie, { type EntityTable, type Table } from 'dexie'
import { type Attachment, type ChecklistItem, type Expense } from './models'
import { addedPackingIds, packingItems } from './packing'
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
  for (const { id, title, detail, status, startTime } of scheduleSeed) {
    if (!lodgingIds.has(id) || !(await schedule.get(id))) continue
    await schedule.update(id, { title, detail, status, ...(startTime && { startTime }), updatedAt: Date.now() })
  }
}

db.version(5).stores({}).upgrade((transaction) => refreshLodging(transaction.table<ScheduleItem, string>('schedule')))
// v5를 먼저 받은 기기에도 주소·객실 안내까지 포함한 문구가 들어가도록 한 번 더 맞춘다.
db.version(6).stores({}).upgrade((transaction) => refreshLodging(transaction.table<ScheduleItem, string>('schedule')))

const seedExpenses: Expense[] = [
  { id: 'flight-finnair', date: '2026-12-09', title: '핀에어 다구간 항공권', category: 'flight', currency: 'KRW', amount: 1207700, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: '마이리얼트립 · 위탁 23kg 포함 · 신한카드 일시불', updatedAt: 0, krwAmount: 1207700 },
  { id: 'prep-neckpillow', date: '2026-12-05', title: '실버채 목베개', category: 'prep', currency: 'KRW', amount: 37800, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: '쿠팡 구매 (12/5 수령 · 후기 페이백 5,000원 별도)', updatedAt: 0, krwAmount: 37800 },
  { id: 'prep-esim', date: '2026-12-07', title: '유심사 유럽 33개국 eSIM 13일 무제한', category: 'prep', currency: 'KRW', amount: 41580, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'freecancel', note: '네이버페이 머니 결제 · 30일 이내 환불 가능', updatedAt: 0, krwAmount: 41580 },
  { id: 'prep-insurance', date: '2026-12-09', title: '카카오페이손해보험 해외여행보험', category: 'prep', currency: 'KRW', amount: 9430, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: '해외여행보험(이탈리아) · 카카오페이머니 결제', updatedAt: 0, krwAmount: 9430 },
  { id: 'rome-stay', date: '2026-12-10', title: 'The RomeHello 3박', category: 'lodging', currency: 'KRW', amount: 161870, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'nonrefundable', note: '아고다 · 4베드 혼성 도미토리 1인 · 조식 포함', updatedAt: 0, krwAmount: 161870 },
  { id: 'rome-tax', date: '2026-12-10', title: 'The RomeHello 숙박세 (1박 €3.50)', category: 'lodging', currency: 'EUR', amount: 10.5, paymentStatus: 'onsite', paymentMethod: 'card', refundPolicy: 'na', note: '체크인 시 현장 결제 · 3박', updatedAt: 0, krwAmount: null },
  { id: 'rome-oste-boschetto', date: '2026-12-10', title: "L'oste del Boschetto", category: 'food', currency: 'EUR', amount: 25.5, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: '그리치아, 티라미수', updatedAt: 0, krwAmount: null },
  { id: 'rome-transit-bit100', date: '2026-12-10', title: '로마 교통카드 1회권 (ATAC BIT100) 2장', category: 'transport', currency: 'EUR', amount: 3, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: '€1.50 × 2장 · 현금 구매', updatedAt: 0, krwAmount: null },
  { id: 'rome-transit-dropticket', date: '2026-12-10', title: '로마 교통카드 1회권 (ATAC BIT100, DropTicket)', category: 'transport', currency: 'EUR', amount: 1.5, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: 'DropTicket 앱 카드 결제 · 1장', updatedAt: 0, krwAmount: null },
  { id: 'rome-roscioli-dinner', date: '2026-12-10', title: '로시올리 살루메리아 콘 쿠치나', category: 'food', currency: 'EUR', amount: 32.5, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: '카치오 에 페페·카르보나라·블랙 트러플 부라타 · 총 €65 현금을 동행과 반반 (내 몫 €32.50)', updatedAt: 0, krwAmount: null },
  { id: 'rome-fatamorgana', date: '2026-12-10', title: 'Fatamorgana Chiavari 젤라또', category: 'food', currency: 'EUR', amount: 3.5, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: 'Via dei Chiavari 37A · 총 €7 현금을 동행과 반반 (내 몫 €3.50)', updatedAt: 0, krwAmount: null },
  { id: 'vatican-tour', date: '2026-12-12', title: '바티칸 패스트트랙 투어 (유로자전거나라)', category: 'ticket', currency: 'KRW', amount: 69000, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: '마이리얼트립 기본가 기준 (실제 결제액 확인 필요)', updatedAt: 0, krwAmount: 69000 },
  { id: 'vatican-onsite', date: '2026-12-12', title: '바티칸 입장료·수신기', category: 'ticket', currency: 'EUR', amount: 45, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: '12/12 현장 현금 결제 실제 €45 (입장료·수신기) · 예상 €52보다 €7 적음', updatedAt: 0, krwAmount: null },
  { id: 'tuscany-tour', date: '2026-12-13', title: '토스카나 샌딩 투어 (로마 → 피렌체)', category: 'ticket', currency: 'KRW', amount: 169000, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: '마이리얼트립 도슨트트래블 · 네이버페이 결제', updatedAt: 0, krwAmount: 169000 },
  { id: 'tuscany-onsite', date: '2026-12-13', title: '토스카나 투어 현지 불포함', category: 'ticket', currency: 'EUR', amount: 26, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: '당일 가이드에게 현장 비용 €26 현금 지급 (치비타 디 반뇨레조 입장 €5 + 왕복 미니버스 €3 + 몬테풀치아노 와이너리 €15 + 수신기 €3) · 예상 €27에서 €1 정정', updatedAt: 0, krwAmount: null },
  { id: 'florence-stay', date: '2026-12-13', title: '피렌체 리사 하우스 3박', category: 'lodging', currency: 'KRW', amount: 202955, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: '마이리얼트립 · 남성 전용 도미토리 · 무료 한식 조식', updatedAt: 0, krwAmount: 202955 },
  { id: 'florence-tax', date: '2026-12-13', title: '리사 하우스 도시세 (1인 1박 €6)', category: 'lodging', currency: 'EUR', amount: 18, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: '리사 하우스 3박(12/13~16) 숙박세(도시세) · 체크인 시 현금 결제 실제 €18 (1인 1박 €6 × 3박) · 예상 €18과 동일', updatedAt: 0, krwAmount: null },
  { id: 'italo-milan', date: '2026-12-16', title: 'Italo 9928 피렌체 → 밀라노', category: 'train', currency: 'EUR', amount: 30.32, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: 'Prima Business 2호차 54번 (좌석 지정 €4 포함)', updatedAt: 0, krwAmount: null },
  { id: 'milan-stay', date: '2026-12-16', title: 'B&B Antico Cortile 1박', category: 'lodging', currency: 'KRW', amount: 93902, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'freecancel', note: '아고다 · 디럭스 더블룸 · 조식 포함', updatedAt: 0, krwAmount: 93902 },
  { id: 'milan-tax', date: '2026-12-17', title: 'B&B Antico Cortile 숙박세 (도시세)', category: 'lodging', currency: 'EUR', amount: 9.5, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: 'B&B Antico Cortile 1박 숙박세(도시세) · 체크아웃 시 현금 €9.50 납부', updatedAt: 0, krwAmount: null },
  { id: 'vr-out', date: '2026-12-18', title: 'VR 헬싱키 → 로바니에미', category: 'train', currency: 'EUR', amount: 102.60, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', updatedAt: 0, krwAmount: null },
  { id: 'koti-1', date: '2026-12-18', title: 'Hostel Café Koti 첫 숙박', category: 'lodging', currency: 'EUR', amount: 55.80, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'nonrefundable', updatedAt: 0, krwAmount: null },
  { id: 'koti-2', date: '2026-12-20', title: 'Hostel Café Koti 두 번째 숙박', category: 'lodging', currency: 'EUR', amount: 55.80, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'nonrefundable', updatedAt: 0, krwAmount: null },
  { id: 'vr-back', date: '2026-12-21', title: 'VR 로바니에미 → 헬싱키', category: 'train', currency: 'EUR', amount: 65, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', updatedAt: 0, krwAmount: null },
  { id: 'hel-stay', date: '2026-12-21', title: 'Hostel Diana Park 1박', category: 'lodging', currency: 'KRW', amount: 45345, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'nonrefundable', note: '아고다 · 6베드 혼성 도미토리 1침대', updatedAt: 0, krwAmount: 45345 },
  { id: 'rome-mcdonalds', date: '2026-12-11', title: '맥도날드', category: 'food', currency: 'EUR', amount: 3.4, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: '간단 점심', updatedAt: 0, krwAmount: null },
  { id: 'rome-pantheon-inside', date: '2026-12-11', title: '판테온 입장', category: 'ticket', currency: 'EUR', amount: 7, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', updatedAt: 0, krwAmount: null },
  { id: 'rome-piccolo-buco', date: '2026-12-11', title: '피콜로 부코', category: 'food', currency: 'EUR', amount: 21, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: 'Burrata Margherita', updatedAt: 0, krwAmount: null },
  { id: 'rome-giolitti', date: '2026-12-11', title: '지올리띠 젤라또', category: 'food', currency: 'EUR', amount: 3.8, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: '라이스 젤라또', updatedAt: 0, krwAmount: null },
  { id: 'rov-dorm-hilli3', date: '2026-12-19', title: 'Dorm Hilli3 (Aakenus) 1박', category: 'lodging', currency: 'EUR', amount: 75, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'nonrefundable', note: 'Best Available Rate Room Only · 공식 사이트 카드 결제 · 침구류 €15 현장 별도', updatedAt: 0, krwAmount: null },
  { id: 'rome-roscioli-forno', date: '2026-12-12', title: '안티코 포르노 로시올리 (Antico Forno Roscioli)', category: 'food', currency: 'EUR', amount: 7.3, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: '점심 테이크아웃 · 피자 비앙카 100g·피자 로싸 100g·수플리 클래식 1개', updatedAt: 0, krwAmount: null },
  { id: 'rome-mart-lemonsoda', date: '2026-12-12', title: '마트 음료 (Lemonsoda)', category: 'food', currency: 'EUR', amount: 0.6, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: 'Carrefour Express Via del Biscione', updatedAt: 0, krwAmount: null },
  { id: 'rome-transit-433', date: '2026-12-12', title: '로마 교통 (카드 결제)', category: 'transport', currency: 'EUR', amount: 4.33, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: '사용자 확인 · 카드 승인 €4.33', updatedAt: 0, krwAmount: null },
  { id: 'rome-mrclood', date: '2026-12-11', title: 'Mr.Clood Bistrot', category: 'food', currency: 'EUR', amount: 27.5, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: '트라스테베레 저녁 식사 · Via Luciano Manara 13', updatedAt: 0, krwAmount: null },
  { id: 'rome-transit-bit100-1211', date: '2026-12-11', title: '로마 교통카드 1회권 (ATAC BIT100, DropTicket) 1장', category: 'transport', currency: 'EUR', amount: 1.5, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: '12/11 15:27 DropTicket/Nexi 카드 결제 · 1장', updatedAt: 0, krwAmount: null },
  { id: 'rome-pompi-trevi', date: '2026-12-11', title: '폼피 트레비 (Pompi Trevi) 티라미수', category: 'food', currency: 'EUR', amount: 3.6, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: '총 €18.00 현금 결제(4명 몫) · 동행 몫 €14.40은 계좌이체로 받아 내 몫 €3.60만 지출', updatedAt: 0, krwAmount: null },
  { id: 'rome-buca-ripetta', date: '2026-12-12', title: '라 부카 디 리펫타 (La Buca di Ripetta)', category: 'food', currency: 'EUR', amount: 19.25, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: '내 식사분 카드 결제 €19.25 · 현장 합류 2인 · 동행에게 건넨 현금 €50은 계좌이체로 받아 지출 아님', updatedAt: 0, krwAmount: null },
  { id: 'rome-mart-1212', date: '2026-12-12', title: '마트 소비', category: 'food', currency: 'EUR', amount: 0.8, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: '12/12 저녁 마트 현금 결제', updatedAt: 0, krwAmount: null },
  { id: 'jamwon-friend-allowance', date: '2026-12-12', title: '잠원동 친구 용돈', category: 'misc', currency: 'EUR', amount: 20, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: '잠원동 친구에게 준 용돈 · 현금 €20', updatedAt: 0, krwAmount: null },
  { id: 'pienza-buca-delle-fate', date: '2026-12-13', title: '트라토리아 라 부카 델레 파테 (피엔차)', category: 'food', currency: 'EUR', amount: 22, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: '토스카나 투어 중 피엔차 점심 · Corso il Rossellino 38/A · €22 현금', updatedAt: 0, krwAmount: null },
  { id: 'pienza-cafe-tea', date: '2026-12-13', title: '피엔차 근처 카페 (홍차)', category: 'food', currency: 'EUR', amount: 3.5, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: '라 부카 델레 파테 인근 카페 · 홍차 €3.50 현금', updatedAt: 0, krwAmount: null },
  { id: 'montepulciano-wine', date: '2026-12-13', title: '몬테풀치아노 와이너리 와인 구매', category: 'misc', currency: 'EUR', amount: 90, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: '몬테풀치아노 와이너리(Vino Nobile) 시음 후 구매한 와인 · 현금 €90', updatedAt: 0, krwAmount: null },
  { id: 'florence-il-paiolo-cash', date: '2026-12-13', title: '일 파이올로 저녁 (Il Paiolo)', category: 'food', currency: 'EUR', amount: 45, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: '2026-12-13 저녁 · Ristorante il Paiolo, Via del Corso 42/R Firenze · 총 €109 중 현금 €100 + 카드 €9 결제, 친구에게 €55 받아 내 몫은 €54 · 현금 결제분 €45', updatedAt: 0, krwAmount: null },
  { id: 'florence-il-paiolo-card', date: '2026-12-13', title: '일 파이올로 저녁 잔액 분할 결제 (Il Paiolo)', category: 'food', currency: 'EUR', amount: 9, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: '2026-12-13 저녁 · Ristorante il Paiolo, Via del Corso 42/R Firenze · 총 €109 중 현금 €100 + 카드 €9 결제, 친구에게 €55 받아 내 몫은 €54 · 카드 결제분 €9', updatedAt: 0, krwAmount: null },
  { id: 'flixbus-venice-roundtrip', date: '2026-12-15', title: 'FlixBus 피렌체 ↔ 베네치아 왕복', category: 'transport', currency: 'EUR', amount: 26.87, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: '12/15 당일치기 왕복 · 09:35 Villa Costanza → 13:40 Tronchetto / 18:50 Tronchetto → 23:00 Piazzale Montelungo · 카드 결제 €26.87', updatedAt: 0, krwAmount: null },
  { id: 'caffe-del-verone', date: '2026-12-14', title: '카페 델 베로네 (Caffè del Verone)', category: 'food', currency: 'EUR', amount: 7, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: 'Caffè del Verone · 총 €14 중 동행에게 €7 받아 내 몫 €7 · Piazza della Santissima Annunziata 13(이노첸티 옥상)', updatedAt: 0, krwAmount: null },
  { id: 'vini-e-vecchi-sapori', date: '2026-12-14', title: '비니 에 베키 사포리 점심 (Vini e Vecchi Sapori)', category: 'food', currency: 'EUR', amount: 30, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: '점심 Vini e Vecchi Sapori · 총 €60 중 동행에게 €30 받아 내 몫 €30 · Via dei Magazzini 3/r', updatedAt: 0, krwAmount: null },
  { id: 'osteria-caffe-italiano', date: '2026-12-14', title: '오스테리아 카페 이탈리아노 저녁 (Osteria Caffè Italiano)', category: 'food', currency: 'EUR', amount: 24, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: '저녁 Osteria Caffè Italiano · 총 €48 중 동행에게 €24 받아 내 몫 €24 · Via dell\'Isola delle Stinche 11/13r', updatedAt: 0, krwAmount: null },
  { id: 'venice-vaporetto', date: '2026-12-15', title: '베네치아 바포레토 2번', category: 'transport', currency: 'EUR', amount: 9.5, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: '12/15 Tronchetto Mercato → S. Marco-S. Zaccaria · 비접촉 카드 탭', updatedAt: 0, krwAmount: null },
  { id: 'venice-magna-bevi-tasi', date: '2026-12-15', title: '마그나 베비 타시 치케티 (Magna Bevi Tasi)', category: 'food', currency: 'EUR', amount: 6, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: '산 마르코 인근 바카로 · 치케티 2개 현금', updatedAt: 0, krwAmount: null },
  { id: 'venice-regina-corner', date: '2026-12-15', title: '레지나 코너 저녁 (Regina Corner Ristorante)', category: 'food', currency: 'EUR', amount: 56, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: 'Sestiere Dorsoduro 2934 · 베네치아 저녁 식사 현금 €56', updatedAt: 0, krwAmount: null },
  { id: 'uffizi-ticket', date: '2026-12-16', title: '우피치 미술관 당일권 (Uffizi intero)', category: 'ticket', currency: 'EUR', amount: 25, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: '16/12/2026 09:15 입장 1인 · 예약코드 3Q4K73CZ · 카드 결제 €25', updatedAt: 0, krwAmount: null },
  { id: 'florence-ciro-lunch', date: '2026-12-16', title: '치로 앤 선즈 점심 (Ciro and Sons)', category: 'food', currency: 'EUR', amount: 18, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: 'Via del Giglio 28/r, Firenze · 체크아웃 후 시내 산책하며 점심 · 현금 €18', updatedAt: 0, krwAmount: null },
  { id: 'milan-starbucks-roastery', date: '2026-12-16', title: '스타벅스 리저브 로스터리 밀라노 (올레아토 아포가토)', category: 'food', currency: 'EUR', amount: 12, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: 'Oleato Affogato · Piazza Cordusio 3 Milano · 17:45 현금 €12', updatedAt: 0, krwAmount: null },
  { id: 'milan-pam-mart', date: '2026-12-16', title: 'Pam local (마트)', category: 'food', currency: 'EUR', amount: 5.5, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: '파스타 소스·생수 등 장보기 · 카드 €5.50', updatedAt: 0, krwAmount: null },
  { id: 'milan-metro-1216', date: '2026-12-16', title: '밀라노 지하철 1회 (시내 이동)', category: 'transport', currency: 'EUR', amount: 2.2, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: '12/16 밀라노 지하철 1회 비접촉 카드 결제 €2.20 (ATM 1회권 · 시내 이동)', updatedAt: 0, krwAmount: null },
  { id: 'milan-metro-1216-cash', date: '2026-12-16', title: '밀라노 지하철 1회 (현금)', category: 'transport', currency: 'EUR', amount: 2, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: '12/16 밀라노 지하철 1회 현금 €2.00 (숙소 귀가)', updatedAt: 0, krwAmount: null },
  { id: 'milan-airport-bus', date: '2026-12-17', title: 'Autostradale 공항버스 (밀라노 중앙역 → 말펜사 T1)', category: 'transport', currency: 'EUR', amount: 4.99, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'nonrefundable', note: '12/17 15:50 Milano Centrale(Via Sammartini) → 17:00 Malpensa T1 Partenze · 카드 €4.99 · 수하물 포함, 변경·환불 불가', updatedAt: 0, krwAmount: null },
  { id: 'rov-mart-1218', date: '2026-12-18', title: '마트 장보기 (로바니에미)', category: 'food', currency: 'EUR', amount: 8.15, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: '로바니에미 시내 마트 장보기 · 현금 €8.15', updatedAt: 0, krwAmount: null },
  { id: 'rov-koti-luggage-1219', date: '2026-12-19', title: 'Hostel Café Koti 캐리어 보관 (overnight)', category: 'lodging', currency: 'EUR', amount: 5, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: '체크아웃 후 캐리어를 Café Koti에 overnight 보관 · 현금 €5.00', updatedAt: 0, krwAmount: null },
  // 12/19 Polar Lapland 오로라 그룹 투어는 기상 악화로 취소되어 전액 환불을 기다리는 중이다. 사용자 지시(2026-12-20 "그 환불 예정인건 총액에서 빼줘.")로
  // 가계부 지출 총액에서 빼서 seedExpenses에 넣지 않는다(일정에는 취소 기록으로 남아 있음). v34 마이그레이션에서 기존 기기의 지출도 지운다.
  { id: 'milan-officina-riso-lunch', date: '2026-12-17', title: 'Officina del Riso Navigli (밀라노 점심)', category: 'food', currency: 'EUR', amount: 13.75, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: 'TheFork 50% 할인 적용 · 현금 결제', updatedAt: 0, krwAmount: null },
  { id: 'rov-husky-1219', date: '2026-12-19', title: "Santa's Husky Rides (산타 마을 워크인)", category: 'ticket', currency: 'EUR', amount: 65.5, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: '산타클로스 마을 2.5km 허스키 썰매 · 현장 워크인 카드 결제', updatedAt: 0, krwAmount: null },
  { id: 'rov-santas-pets-1219', date: '2026-12-19', title: "Santa's Pets 입장권", category: 'ticket', currency: 'EUR', amount: 15, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: "산타클로스 마을 Santa's Pets 입장권 · 현장 구매 · 현금 €15.00", updatedAt: 0, krwAmount: null },
  { id: 'rov-salmon-1219', date: '2026-12-19', title: "연어 스테이크 (Santa's Salmon Place)", category: 'food', currency: 'EUR', amount: 33.5, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: "산타클로스 마을 Santa's Salmon Place · 연어 스테이크 · 카드 €33.50", updatedAt: 0, krwAmount: null },
  { id: 'rov-bus-1219', date: '2026-12-19', title: '로바니에미 시내버스 왕복 (€3.30 × 2)', category: 'transport', currency: 'EUR', amount: 6.6, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: '로바니에미 시내버스 아침·저녁 왕복 · €3.30 × 2 · 카드 €6.60', updatedAt: 0, krwAmount: null },
  { id: 'rov-ksupermarket-1219', date: '2026-12-19', title: 'K-Supermarket 장보기 (로바니에미)', category: 'food', currency: 'EUR', amount: 10, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: '로바니에미 K-Supermarket 장보기 · 카드 €10.00', updatedAt: 0, krwAmount: null },
  { id: 'aurora-book-lapland-1220', date: '2026-12-20', title: 'Book Lapland Super Bus (Unlimited Time & Mileage)', category: 'ticket', currency: 'EUR', amount: 219, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: 'Unlimited Time & Mileage Northern Lights Group Tour · 17:30 Koskikatu 22 출발(17:15 집합) · 스웨덴 Abisko 방향 · 100% 보장 · 카드 €219.00', updatedAt: 0, krwAmount: null },
  { id: 'rov-roka-1220', date: '2026-12-20', title: 'Ravintola Roka Street Bistro (로바니에미 점심)', category: 'food', currency: 'EUR', amount: 33.4, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: 'Ainonkatu 3, Rovaniemi · 점심 식사 · 카드 €33.40', updatedAt: 0, krwAmount: null },
  { id: 'rov-bus-1221', date: '2026-12-21', title: '로바니에미 시내버스 (Waltti Mobiili 앱 존A 60분권)', category: 'transport', currency: 'EUR', amount: 3.3, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: '로바니에미 시내 → 역 이동 · Waltti Mobiili 앱 존A 60분권 · 카드 €3.30', updatedAt: 0, krwAmount: null },
  { id: 'rov-santas-doner-1221', date: '2026-12-21', title: "Santa's Döner Kebab (로바니에미)", category: 'food', currency: 'EUR', amount: 17.92, paymentStatus: 'paid', paymentMethod: 'cash', refundPolicy: 'na', note: 'Koskikatu 18, 96200 Rovaniemi · 현금 €17.92', updatedAt: 0, krwAmount: null },
  { id: 'hel-topmeal-1222', date: '2026-12-22', title: '99 TopMeal (Mikonkatu 8, 헬싱키 점심)', category: 'food', currency: 'EUR', amount: 16, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: 'Mikonkatu 8, Helsinki · 타이완식 소고기 국수 점심 · 카드 €16.00', updatedAt: 0, krwAmount: null },
  { id: 'hel-starbucks-minicup-1222', date: '2026-12-22', title: '스타벅스 미니컵 (헬싱키)', category: 'misc', currency: 'EUR', amount: 20.5, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: '헬싱키 중앙역 스타벅스(Elielinaukio 3) · 핀란드 미니컵 기념품 · 카드 €20.50', updatedAt: 0, krwAmount: null },
  { id: 'hel-rams-roasters-1222', date: '2026-12-22', title: 'Rams Roasters (울란린나 카페)', category: 'food', currency: 'EUR', amount: 6.5, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: 'Neitsytpolku 10, Ullanlinna, Helsinki · 시나몬롤(코르바푸우티) · 카드 €6.50', updatedAt: 0, krwAmount: null },
  { id: 'hel-hsl-abc-1222', date: '2026-12-22', title: 'HSL ABC권 (시내 → 헬싱키 공항, 90분)', category: 'transport', currency: 'EUR', amount: 4.5, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: 'HSL 앱 단일권 ABC · 헬싱키 시내 → 공항역(I열차) · 구매 시점부터 90분 유효 · 카드 €4.50', updatedAt: 0, krwAmount: null },
  { id: 'hel-ksupermarket-gifts-1222', date: '2026-12-22', title: '마트 기념품 (헬싱키 K-Supermarket Postitalo)', category: 'misc', currency: 'EUR', amount: 91.5, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: 'K-Supermarket Postitalo · 핀란드 기념품/초콜릿/잼 등 · 카드 €91.50', updatedAt: 0, krwAmount: null },
  { id: 'hel-lumene-lipglow-1222', date: '2026-12-22', title: 'Lumene Lip Glow Oil Balm 1 Sugar (헬싱키 공항 면세점)', category: 'misc', currency: 'EUR', amount: 10.5, paymentStatus: 'paid', paymentMethod: 'card', refundPolicy: 'na', note: '헬싱키 공항 비솅겐 면세점 · Lumene Lip Glow Oil Balm 1 Sugar · 카드 €10.50', updatedAt: 0, krwAmount: null },
]

// 12/7 기준 바티칸·토스카나 투어, Italo 기차 및 누락된 가계부 지출을 반영한다.
const refreshedScheduleIds = new Set(['rome-out', 'train-florence', 'train-milan', 'rov-gap'])

db.version(7).stores({}).upgrade(async (transaction) => {
  const schedule = transaction.table<ScheduleItem, string>('schedule')
  const expenses = transaction.table<Expense, string>('expenses')
  const now = Date.now()
  for (const item of scheduleSeed) {
    if (item.id === 'vatican-tour') {
      if (!(await schedule.get(item.id))) await schedule.put({ ...item, updatedAt: now })
    } else if (refreshedScheduleIds.has(item.id) && await schedule.get(item.id)) {
      const { title, detail, status, type, startTime, endTime, service, order } = item
      await schedule.update(item.id, { title, detail, status, type, startTime, endTime, service, order, updatedAt: now })
    }
  }
  for (const expense of seedExpenses) {
    if (!(await expenses.get(expense.id))) {
      await expenses.put({ ...expense, updatedAt: now })
    }
  }
})

// 2026-12-08 준비물 목록에 추가된 8개를 이미 설치된 기기에도 반영한다.
// 기존 항목의 ID·체크 상태는 건드리지 않고, 같은 ID나 같은 이름이 이미 있으면 넣지 않는다.
const addedPacking = new Set(addedPackingIds)

db.version(8).stores({}).upgrade(async (transaction) => {
  const checklist = transaction.table<ChecklistItem, string>('checklist')
  const existing = await checklist.toArray()
  const ids = new Set(existing.map((item) => item.id))
  const texts = new Set(existing.map((item) => item.text.trim()))
  const now = Date.now()
  const missing = packingItems.filter((item) => addedPacking.has(item.id) && !ids.has(item.id) && !texts.has(item.text))
  if (missing.length) await checklist.bulkAdd(missing.map((item) => ({ ...item, updatedAt: now })))
})

// 2026-12-09 준비물 목록에 추가된 수영복·안경닦이만 골라 넣는다.
// 기존 항목의 ID·체크 상태는 건드리지 않고, 같은 ID나 같은 이름이 이미 있으면 넣지 않는다.
const addedPacking9 = new Set(['packing-2026-3-9', 'packing-2026-7-7'])

db.version(9).stores({}).upgrade(async (transaction) => {
  const checklist = transaction.table<ChecklistItem, string>('checklist')
  const existing = await checklist.toArray()
  const ids = new Set(existing.map((item) => item.id))
  const texts = new Set(existing.map((item) => item.text.trim()))
  const now = Date.now()
  const missing = packingItems.filter((item) => addedPacking9.has(item.id) && !ids.has(item.id) && !texts.has(item.text))
  if (missing.length) await checklist.bulkAdd(missing.map((item) => ({ ...item, updatedAt: now })))
})

// 2026-12-09 추가된 여행자보험·목베개 지출을 이미 설치된 기기에도 넣는다.
// 기존 지출의 ID·결제 상태·메모는 건드리지 않고, 같은 ID가 이미 있을 때만 건너뛴다.
const addedExpenses10 = ['prep-insurance', 'prep-neckpillow']

db.version(10).stores({}).upgrade(async (transaction) => {
  const expenses = transaction.table<Expense, string>('expenses')
  const now = Date.now()
  for (const expense of seedExpenses) {
    if (!addedExpenses10.includes(expense.id)) continue
    if (!(await expenses.get(expense.id))) await expenses.put({ ...expense, updatedAt: now })
  }
})

// 2026-12-10 추가: 가계부 결제수단(카드/현금) 구분과, 12/18 오로라 투어·12/19 Dorm Hilli3 지출·일정.
// 기존 지출은 결제수단이 비어 있으면 카드로 채우고, 새 지출·일정은 같은 ID가 없을 때만 넣는다.
const addedExpenses11 = ['aurora-lapland', 'rov-dorm-hilli3']

db.version(11).stores({}).upgrade(async (transaction) => {
  const schedule = transaction.table<ScheduleItem, string>('schedule')
  const expenses = transaction.table<Expense, string>('expenses')
  const now = Date.now()
  for (const expense of await expenses.toArray()) {
    if (expense.paymentMethod !== 'card' && expense.paymentMethod !== 'cash') {
      await expenses.update(expense.id, { paymentMethod: 'card' })
    }
  }
  for (const expense of seedExpenses) {
    if (!addedExpenses11.includes(expense.id)) continue
    if (!(await expenses.get(expense.id))) await expenses.put({ ...expense, updatedAt: now })
  }
  await refreshLodging(schedule)
  const aurora = scheduleSeed.find((item) => item.id === 'aurora-lapland')
  if (aurora && !(await schedule.get(aurora.id))) await schedule.put({ ...aurora, updatedAt: now })
})

// 2026-12-10 추가: 12/11 14:30 로시올리 살루메리아 점심 예약 일정.
// 이름이 같은 일정이 이미 있으면 건너뛰어 로컬 수정을 덮어쓰지 않는다.
const addedSchedule12 = ['roscioli-lunch']

db.version(12).stores({}).upgrade(async (transaction) => {
  const schedule = transaction.table<ScheduleItem, string>('schedule')
  const now = Date.now()
  for (const item of scheduleSeed) {
    if (!addedSchedule12.includes(item.id)) continue
    if (!(await schedule.get(item.id))) await schedule.put({ ...item, updatedAt: now })
  }
})

// 2026-12-10 로마 L'oste del Boschetto 현금 지출(€25.50 · 그리치아, 티라미수)을 반영한다.
// 같은 ID가 이미 있으면 건너뛰어 로컬 수정을 덮어쓰지 않는다.
const addedExpenses13 = ['rome-oste-boschetto']

db.version(13).stores({}).upgrade(async (transaction) => {
  const expenses = transaction.table<Expense, string>('expenses')
  const now = Date.now()
  for (const expense of seedExpenses) {
    if (!addedExpenses13.includes(expense.id)) continue
    if (!(await expenses.get(expense.id))) await expenses.put({ ...expense, updatedAt: now })
  }
})

// 2026-12-10 밤: 바티칸 투어를 12/11(금) → 12/12(토)로 옴기고, 취소한 12/11 로시올리 점심 예약을 지운다.
// 12/10 로마에서 실제로 간 곳 7곳을 시간 순서대로 넣고, 12/10 지출 4건(교통 2건·로시올리·젤라또)도 함께 반영한다.
// 일정 순서(order)는 12/10 항목을 끼워 넣느라 뒤 항목이 밀리므로 시드 순서로 다시 매긴다.
// 같은 ID가 이미 있으면 건너뛰어 로컬 수정을 덮어쓰지 않는다.
const addedSchedule14 = [
  'rome-pincio', 'rome-trevi', 'rome-pantheon', 'rome-navona',
  'rome-roscioli-dinner', 'rome-fatamorgana', 'rome-colosseo',
]
const addedExpenses14 = [
  'rome-transit-bit100', 'rome-transit-dropticket', 'rome-roscioli-dinner', 'rome-fatamorgana',
]

db.version(14).stores({}).upgrade(async (transaction) => {
  const schedule = transaction.table<ScheduleItem, string>('schedule')
  const expenses = transaction.table<Expense, string>('expenses')
  const now = Date.now()
  for (const item of scheduleSeed) {
    const existing = await schedule.get(item.id)
    if (!existing) continue
    const changes: Partial<ScheduleItem> = {}
    if (existing.order !== item.order) changes.order = item.order
    if (item.id === 'vatican-tour' && (existing.day !== item.day || existing.date !== item.date)) {
      changes.day = item.day
      changes.date = item.date
    }
    if (Object.keys(changes).length) await schedule.update(item.id, { ...changes, updatedAt: now })
  }
  await schedule.delete('roscioli-lunch')
  for (const item of scheduleSeed) {
    if (!addedSchedule14.includes(item.id)) continue
    if (!(await schedule.get(item.id))) await schedule.put({ ...item, updatedAt: now })
  }
  for (const expense of seedExpenses) {
    if (!addedExpenses14.includes(expense.id)) continue
    if (!(await expenses.get(expense.id))) await expenses.put({ ...expense, updatedAt: now })
  }
})

// 2026-12-11 로마에서 실제로 간 곳 4곳(판테온 내부·맥도날드·피콜로 부코·지올리띠)과 지출 4건(€35.20)을 반영한다.
// 12/11 항목을 12/10과 12/12 사이에 끼워 넣느라 뒤 항목의 순서가 밀리므로 시드 순서로 다시 매긴다.
// 같은 ID가 이미 있으면 건너뛰어 로컬 수정을 덮어쓰지 않는다.
const addedSchedule15 = [
  'rome-pantheon-inside', 'rome-mcdonalds', 'rome-piccolo-buco', 'rome-giolitti',
]
const addedExpenses15 = [
  'rome-mcdonalds', 'rome-pantheon-inside', 'rome-piccolo-buco', 'rome-giolitti',
]

db.version(15).stores({}).upgrade(async (transaction) => {
  const schedule = transaction.table<ScheduleItem, string>('schedule')
  const expenses = transaction.table<Expense, string>('expenses')
  const now = Date.now()
  for (const item of scheduleSeed) {
    if (!addedSchedule15.includes(item.id)) continue
    if (!(await schedule.get(item.id))) await schedule.put({ ...item, updatedAt: now })
  }
  for (const item of scheduleSeed) {
    const existing = await schedule.get(item.id)
    if (!existing || existing.order === item.order) continue
    await schedule.update(item.id, { order: item.order, updatedAt: now })
  }
  for (const expense of seedExpenses) {
    if (!addedExpenses15.includes(expense.id)) continue
    if (!(await expenses.get(expense.id))) await expenses.put({ ...expense, updatedAt: now })
  }
})

// 2026-12-12 바티칸 투어 집결을 07:30 치프로역 지상으로 정정하고, 12/11 저녁 19:00 Mr.Clood Bistrot 일정을 넣는다.
// 투어가 12/12로 옮겨졌는데 가계부 두 건이 12/11로 남아 있어 날짜만 시드에 맞춘다(금액·결제 상태·메모는 그대로).
// 12/11 저녁 항목을 끼워 넣느라 뒤 항목의 순서가 밀리므로 시드 순서로 다시 매긴다.
// 같은 ID가 이미 있으면 건너뛰어 로컬 수정을 덮어쓰지 않는다.
const addedSchedule16 = ['rome-mrclood']
const movedExpenseDates16 = ['vatican-tour', 'vatican-onsite']

db.version(16).stores({}).upgrade(async (transaction) => {
  const schedule = transaction.table<ScheduleItem, string>('schedule')
  const expenses = transaction.table<Expense, string>('expenses')
  const now = Date.now()
  for (const item of scheduleSeed) {
    if (addedSchedule16.includes(item.id)) {
      if (!(await schedule.get(item.id))) await schedule.put({ ...item, updatedAt: now })
      continue
    }
    const existing = await schedule.get(item.id)
    if (!existing) continue
    const changes: Partial<ScheduleItem> = {}
    if (existing.order !== item.order) changes.order = item.order
    if (item.id === 'vatican-tour' && (existing.day !== item.day || existing.date !== item.date)) {
      changes.day = item.day
      changes.date = item.date
    }
    if (Object.keys(changes).length) await schedule.update(item.id, { ...changes, updatedAt: now })
  }
  for (const id of movedExpenseDates16) {
    const seed = seedExpenses.find((expense) => expense.id === id)
    const existing = await expenses.get(id)
    if (seed && existing && existing.date !== seed.date) {
      await expenses.update(id, { date: seed.date, updatedAt: now })
    }
  }
})

// 바티칸 투어 집결 시간은 이미 기기에 저장된 일정에도 07:30으로 반영한다.
// 저장된 시간이 예전 값(07:40)일 때만 고쳐, 사용자가 직접 바꿔 둔 시간은 건드리지 않는다.
db.version(17).stores({}).upgrade(async (transaction) => {
  const schedule = transaction.table<ScheduleItem, string>('schedule')
  const seed = scheduleSeed.find((item) => item.id === 'vatican-tour')
  const existing = await schedule.get('vatican-tour')
  if (!seed || !existing) return
  if (existing.startTime !== '07:40' && !(existing.detail ?? '').includes('Cipro역 개찰구')) return
  await schedule.update('vatican-tour', {
    startTime: seed.startTime,
    detail: seed.detail,
    service: seed.service,
    updatedAt: Date.now(),
  })
})

// 2026-12-12 로마 현금 지출 2건(안티코 포르노 로시올리 점심 €7.30 · 마트 Lemonsoda €0.60)을 넣는다.
// 같은 ID가 이미 있으면 건너뛰어 로컬 수정을 덮어쓰지 않는다.
const addedExpenses18 = ['rome-roscioli-forno', 'rome-mart-lemonsoda']

db.version(18).stores({}).upgrade(async (transaction) => {
  const expenses = transaction.table<Expense, string>('expenses')
  const now = Date.now()
  for (const expense of seedExpenses) {
    if (!addedExpenses18.includes(expense.id)) continue
    if (!(await expenses.get(expense.id))) await expenses.put({ ...expense, updatedAt: now })
  }
})

// 2026-12-12 12/12 실제 방문지(로시올리 포르노 점심·마트·핀초 일몰·성 베드로 대성당·라 부카 디 리펫타 저녁) 일정을 넣는다.
const addedSchedule19 = [
  'rome-forno-lunch', 'rome-carrefour-biscione', 'rome-pincio-sunset', 'rome-stpeters', 'rome-buca-ripetta',
]

db.version(19).stores({}).upgrade(async (transaction) => {
  const schedule = transaction.table<ScheduleItem, string>('schedule')
  const now = Date.now()
  for (const item of scheduleSeed) {
    if (addedSchedule19.includes(item.id)) {
      if (!(await schedule.get(item.id))) await schedule.put({ ...item, updatedAt: now })
      continue
    }
    const existing = await schedule.get(item.id)
    if (!existing || existing.order === item.order) continue
    await schedule.update(item.id, { order: item.order, updatedAt: now })
  }
})

// 2026-12-12 로마 교통비 카드 결제 €4.33을 넣는다.
const addedExpenses20 = ['rome-transit-433']

db.version(20).stores({}).upgrade(async (transaction) => {
  const expenses = transaction.table<Expense, string>('expenses')
  const now = Date.now()
  for (const expense of seedExpenses) {
    if (!addedExpenses20.includes(expense.id)) continue
    if (!(await expenses.get(expense.id))) await expenses.put({ ...expense, updatedAt: now })
  }
})

// 2026-12-12 저녁: 12/11 로마 자니콜로 산책·성 천사의 다리 야경·폼피 트레비와 12/16 밀라노 라리나센테 루프탑 일정을 넣는다.
// 12/11~12/12 가계부 6건(Mr.Clood €27.50 카드 · BIT 1회권 €1.50 카드 · 폼피 트레비 €3.60 현금 ·
// 라 부카 디 리펫타 €19.25 카드 · 마트 €0.80 현금)을 넣고, 바티칸 현장 결제는 예상 €52를 실제 현금 €45로 바꾼다.
// 12/11 저녁 항목을 끼워 넣느라 뒤 항목의 순서가 밀리므로 시드 순서로 다시 매긴다.
// 같은 ID가 이미 있으면 건너뛰어 로컬 수정을 덮어쓰지 않는다(바티칸은 저장된 금액이 예상치 €52일 때만 고친다).
const addedSchedule21 = ['rome-gianicolo', 'rome-ponte-santangelo', 'rome-pompi-trevi', 'milan-rinascente']
const addedExpenses21 = [
  'rome-mrclood', 'rome-transit-bit100-1211', 'rome-pompi-trevi', 'rome-buca-ripetta', 'rome-mart-1212',
]

db.version(21).stores({}).upgrade(async (transaction) => {
  const schedule = transaction.table<ScheduleItem, string>('schedule')
  const expenses = transaction.table<Expense, string>('expenses')
  const now = Date.now()
  for (const item of scheduleSeed) {
    if (addedSchedule21.includes(item.id)) {
      if (!(await schedule.get(item.id))) await schedule.put({ ...item, updatedAt: now })
      continue
    }
    const existing = await schedule.get(item.id)
    if (!existing || existing.order === item.order) continue
    await schedule.update(item.id, { order: item.order, updatedAt: now })
  }
  for (const expense of seedExpenses) {
    if (!addedExpenses21.includes(expense.id)) continue
    if (!(await expenses.get(expense.id))) await expenses.put({ ...expense, updatedAt: now })
  }
  const vatican = seedExpenses.find((expense) => expense.id === 'vatican-onsite')
  const storedVatican = await expenses.get('vatican-onsite')
  if (vatican && storedVatican?.amount === 52) {
    await expenses.update('vatican-onsite', {
      title: vatican.title,
      amount: vatican.amount,
      paymentStatus: vatican.paymentStatus,
      paymentMethod: vatican.paymentMethod,
      note: vatican.note,
      updatedAt: now,
    })
  }
  // 결제액이 확정된 두 일정(Mr.Clood·바티칸)은 예상치 문구가 남아 있을 때만 시드 문구로 고친다.
  const staleDetails: Record<string, string> = {
    'rome-mrclood': '가계부 미반영',
    'vatican-tour': '€52 현금 지참',
  }
  for (const [id, marker] of Object.entries(staleDetails)) {
    const seed = scheduleSeed.find((item) => item.id === id)
    const existing = await schedule.get(id)
    if (!seed || !existing || !(existing.detail ?? '').includes(marker)) continue
    await schedule.update(id, { detail: seed.detail, updatedAt: now })
  }
})

// 2026-12-12 밤: 잠원동 친구 용돈 €20 현금 지출을 넣는다. 기존 분류에 맞는 항목이 없어 '기타(misc)' 분류를 새로 쓴다.
// 같은 ID가 이미 있으면 건너뛰어 로컬 수정을 덮어쓰지 않는다.
const addedExpenses22 = ['jamwon-friend-allowance']

db.version(22).stores({}).upgrade(async (transaction) => {
  const expenses = transaction.table<Expense, string>('expenses')
  const now = Date.now()
  for (const expense of seedExpenses) {
    if (!addedExpenses22.includes(expense.id)) continue
    if (!(await expenses.get(expense.id))) await expenses.put({ ...expense, updatedAt: now })
  }
})

// 2026-12-13 토스카나 샌딩 투어를 실제 코스대로 나눠 넣는다: 로마 출발 → 치비타 디 반뇨레조 → 사이프러스 길 →
// 발도르차 평원 → 피엔차 산책(점심 €22 · 카페 홍차 €3.50 현금) → 몬테풀치아노 와이너리(시음 후 와인 €90 현금) → 피렌체 중앙역 하차.
// 같은 날 가이드에게 낸 현장 비용은 예상 €27(현장 결제·카드)에서 실제 €26 현금으로, 리사 하우스 숙박세 €18은 예상(현장 결제·카드)에서
// 체크인 현금 결제로 정정한다(숙박세는 이미 항목이 있어 새로 만들지 않는다).
// 기기에 남아 있는 묶음 일정 'train-florence'는 지우고, 12/13 항목을 끼워 넣느라 뒤 항목의 순서가 밀리므로
// 시드 순서로 다시 매긴다. 같은 ID가 이미 있으면 건너뛰어 로컬 수정을 덮어쓰지 않는다.
const addedSchedule23 = [
  'tuscany-depart', 'tuscany-civita', 'tuscany-cypress', 'tuscany-valdorcia', 'tuscany-pienza',
  'pienza-buca-delle-fate', 'pienza-cafe-tea', 'tuscany-montepulciano', 'tuscany-arrive-florence',
  // 12/13 피렌체 저녁 식사(일 파이올로)와 그 뒤에 들른 젤라또집(벨라 이탈리아), 그 곁의 피렌체 대성당(두오모)도 같은 v23에서 넣는다.
  'florence-il-paiolo', 'bella-italia', 'florence-duomo',
]
const addedExpenses23 = [
  'pienza-buca-delle-fate', 'pienza-cafe-tea', 'montepulciano-wine',
  // 일 파이올로 저녁은 현금·카드로 나눠 냈으므로 결제수단별로 2건(현금 €100 + 카드 €9 = 총 €109)으로 넣는다.
  'florence-il-paiolo-cash', 'florence-il-paiolo-card',
]

db.version(23).stores({}).upgrade(async (transaction) => {
  const schedule = transaction.table<ScheduleItem, string>('schedule')
  const expenses = transaction.table<Expense, string>('expenses')
  const attachments = transaction.table<Attachment, string>('attachments')
  const now = Date.now()
  // 토스카나 투어를 한 항목으로 넣어 둔 기기는 묶음 일정을 지우고 코스별 항목으로 바꾼다.
  // 묶음 일정에 붙여 둔 바우처·티켓 첨부는 새 출발 항목으로 옮겨 그대로 보이게 한다.
  for (const attachment of await attachments.where('scheduleId').equals('train-florence').toArray()) {
    await attachments.update(attachment.id, { scheduleId: 'tuscany-depart', updatedAt: now })
  }
  await schedule.delete('train-florence')
  for (const item of scheduleSeed) {
    if (!addedSchedule23.includes(item.id)) continue
    if (!(await schedule.get(item.id))) await schedule.put({ ...item, updatedAt: now })
  }
  for (const item of scheduleSeed) {
    const existing = await schedule.get(item.id)
    if (!existing || existing.order === item.order) continue
    await schedule.update(item.id, { order: item.order, updatedAt: now })
  }
  for (const expense of seedExpenses) {
    if (!addedExpenses23.includes(expense.id)) continue
    if (!(await expenses.get(expense.id))) await expenses.put({ ...expense, updatedAt: now })
  }
  // 가이드에게 실제로 낸 현장 비용은 €26 현금이었다. 예상치(€27 · 현장 결제 · 카드) 그대로 남아 있는 기기만 정정하고,
  // 사용자가 직접 고쳐 둔 값은 건드리지 않는다.
  const tuscanyOnsite = await expenses.get('tuscany-onsite')
  if (tuscanyOnsite && tuscanyOnsite.amount === 27 && tuscanyOnsite.paymentStatus === 'onsite') {
    await expenses.update('tuscany-onsite', {
      amount: 26,
      paymentStatus: 'paid',
      paymentMethod: 'cash',
      note: seedExpenses.find((item) => item.id === 'tuscany-onsite')?.note ?? tuscanyOnsite.note,
      updatedAt: now,
    })
  }
  // 리사 하우스 숙박세 €18도 체크인 때 현금으로 냈고, 예상치(현장 결제 · 카드)로 남아 있는 기기만 결제 완료·현금으로 바꾸고,
  // 이미 같은 항목이 있으므로 새 지출을 또 만들지 않는다(금액을 두 번 세지 않도록).
  const florenceTax = await expenses.get('florence-tax')
  if (florenceTax && florenceTax.amount === 18 && florenceTax.paymentStatus === 'onsite') {
    await expenses.update('florence-tax', {
      paymentStatus: 'paid',
      paymentMethod: 'cash',
      note: seedExpenses.find((item) => item.id === 'florence-tax')?.note ?? florenceTax.note,
      updatedAt: now,
    })
  }
})

// 12/13 일 파이올로 저녁 €109 중 친구에게 €55를 돌려받았다. 내 몫 €54만 남도록 현금 결제분을 €45로 줄인다.
db.version(24).stores({}).upgrade(async (transaction) => {
  const expenses = transaction.table<Expense, string>('expenses')
  const now = Date.now()
  const seed = seedExpenses.find((item) => item.id === 'florence-il-paiolo-cash')
  const cash = await expenses.get('florence-il-paiolo-cash')
  if (seed && cash && cash.amount === 100) {
    await expenses.update('florence-il-paiolo-cash', { amount: seed.amount, note: seed.note, updatedAt: now })
  }
  const cardSeed = seedExpenses.find((item) => item.id === 'florence-il-paiolo-card')
  const card = await expenses.get('florence-il-paiolo-card')
  if (cardSeed && card && card.note !== cardSeed.note) {
    await expenses.update('florence-il-paiolo-card', { note: cardSeed.note, updatedAt: now })
  }
})

// 2026-12-15 피렌체 → 베네치아 당일치기(FlixBus 왕복 €26.87 카드) 일정과 지출을 넣는다.
// 12/15 항목을 끼워 넣느라 뒤 항목의 순서가 밀리므로 시드 순서로 다시 매긴다.
// 같은 ID가 이미 있으면 건너뛰어 로컬 수정을 덮어쓰지 않는다.
const addedSchedule25 = [
  'venice-tram-out', 'venice-flixbus-out', 'venice-peoplemover-in', 'venice-santa-lucia', 'venice-lunch-bacaro',
  'venice-rialto', 'venice-san-marco', 'venice-sighs', 'venice-accademia-sunset', 'venice-bacaro-schiavi',
  'venice-return-walk', 'venice-peoplemover-out', 'venice-flixbus-back',
]
const addedExpenses25 = ['flixbus-venice-roundtrip']

db.version(25).stores({}).upgrade(async (transaction) => {
  const schedule = transaction.table<ScheduleItem, string>('schedule')
  const expenses = transaction.table<Expense, string>('expenses')
  const now = Date.now()
  for (const item of scheduleSeed) {
    if (addedSchedule25.includes(item.id)) {
      if (!(await schedule.get(item.id))) await schedule.put({ ...item, updatedAt: now })
      continue
    }
    const existing = await schedule.get(item.id)
    if (!existing || existing.order === item.order) continue
    await schedule.update(item.id, { order: item.order, updatedAt: now })
  }
  for (const expense of seedExpenses) {
    if (!addedExpenses25.includes(expense.id)) continue
    if (!(await expenses.get(expense.id))) await expenses.put({ ...expense, updatedAt: now })
  }
})

// 2026-12-14 피렌체에서 실제로 다닌 12곳을 순서대로 넣고, 12/14 지출 3건(Caffè del Verone €14 현금 ·
// Vini e Vecchi Sapori 점심 €60 현금 · Osteria Caffè Italiano 저녁 €48 카드)을 반영한다.
// 동행 몫 €61은 수입이라 지출로 넣지 않는다(2026-12-22 정산 완료 → v36에서 내 몫 금액만 남김).
// 12/13에 pending으로 남아 있던 두오모는 실제 방문일(12/14)로 옮기고 status를 confirmed로 바꾼다.
// 12/14 항목을 끼워 넣느라 뒤 항목의 순서가 밀리므로 시드 순서로 다시 매긴다.
// 같은 ID가 이미 있으면 건너뛰어 로컬 수정을 덮어쓰지 않는다.
const addedSchedule26 = [
  'florence-piazza-repubblica', 'florence-caffe-verone', 'florence-vini-vecchi-sapori', 'florence-palazzo-vecchio',
  'florence-ponte-vecchio', 'florence-ponte-grazie', 'florence-piazzale-michelangelo', 'florence-torretta',
  'florence-santa-croce-market', 'florence-odeon', 'florence-osteria-caffe-italiano',
]
const addedExpenses26 = ['caffe-del-verone', 'vini-e-vecchi-sapori', 'osteria-caffe-italiano']

db.version(26).stores({}).upgrade(async (transaction) => {
  const schedule = transaction.table<ScheduleItem, string>('schedule')
  const expenses = transaction.table<Expense, string>('expenses')
  const now = Date.now()
  for (const item of scheduleSeed) {
    if (addedSchedule26.includes(item.id)) {
      if (!(await schedule.get(item.id))) await schedule.put({ ...item, updatedAt: now })
      continue
    }
    const existing = await schedule.get(item.id)
    if (!existing) continue
    const changes: Partial<ScheduleItem> = {}
    if (existing.order !== item.order) changes.order = item.order
    // 두오모는 12/13에 pending으로 두었던 항목이다. 아직 12/13에 있거나 pending이면 실제 방문일로 옮긴다.
    // 이미 12/14로 옮겨 둔 기기의 수정은 건드리지 않는다.
    if (item.id === 'florence-duomo' && (existing.day !== item.day || existing.date !== item.date || existing.status === 'pending')) {
      changes.day = item.day
      changes.date = item.date
      changes.status = item.status
      changes.title = item.title
      changes.detail = item.detail
    }
    if (Object.keys(changes).length) await schedule.update(item.id, { ...changes, updatedAt: now })
  }
  for (const expense of seedExpenses) {
    if (!addedExpenses26.includes(expense.id)) continue
    if (!(await expenses.get(expense.id))) await expenses.put({ ...expense, updatedAt: now })
  }
})

// 2026-12-15 베네치아 당일치기 실제 지출 3건과 12/16 우피치 당일권 €25를 가계부에 넣고,
// 18시 이후 동선을 실제대로(버스 타는 쪽으로 산책) 고치고 우피치 09:15 일정을 바우처로 추가한다.
// 같은 ID가 이미 있으면 건너뛰고, 순서는 시드 순서로 다시 매긴다.
const addedSchedule27 = ['uffizi-gallery']
const addedExpenses27 = ['venice-vaporetto', 'venice-magna-bevi-tasi', 'venice-regina-corner', 'uffizi-ticket']

db.version(27).stores({}).upgrade(async (transaction) => {
  const schedule = transaction.table<ScheduleItem, string>('schedule')
  const expenses = transaction.table<Expense, string>('expenses')
  const now = Date.now()
  for (const item of scheduleSeed) {
    if (addedSchedule27.includes(item.id)) {
      if (!(await schedule.get(item.id))) await schedule.put({ ...item, updatedAt: now })
      continue
    }
    const existing = await schedule.get(item.id)
    if (!existing) continue
    const changes: Partial<ScheduleItem> = {}
    if (existing.order !== item.order) changes.order = item.order
    if (item.id === 'venice-return-walk' && existing.title !== item.title) {
      changes.title = item.title
      changes.detail = item.detail
    }
    if (Object.keys(changes).length) await schedule.update(item.id, { ...changes, updatedAt: now })
  }
  for (const expense of seedExpenses) {
    if (!addedExpenses27.includes(expense.id)) continue
    if (!(await expenses.get(expense.id))) await expenses.put({ ...expense, updatedAt: now })
  }
})

// 2026-12-16 피렌체 → 밀라노 1일차 실제 동선(점심·스타벅스 리저브·두오모와 브레라 야경·Pam 마트)과
// 12/17 Autostradale 공항버스를 일정에 넣고, 같은 날 지출 5건(점심 €18 현금 · 올레아토 아포가토 €12 현금 ·
// Pam 마트 €5.50 카드 · 지하철 2회 €4.40 카드 · 12/17 공항버스 €4.99 카드)을 가계부에 넣는다.
// 예정으로 두었던 라리나센테 루프탑(milan-rinascente)은 실제로 가지 않아 지우고, 그 자리에 걸은 야경 코스를 넣는다.
// 12/16 항목을 끼워 넣느라 뒤 항목의 순서가 밀리므로 시드 순서로 다시 매긴다.
// 같은 ID가 이미 있으면 건너뛰어 로컬 수정을 덮어쓰지 않는다.
const addedSchedule28 = [
  'florence-ciro-lunch', 'milan-starbucks-roastery', 'milan-duomo-brera-night', 'milan-pam-mart', 'milan-airport-bus',
]
const addedExpenses28 = [
  'florence-ciro-lunch', 'milan-starbucks-roastery', 'milan-pam-mart', 'milan-metro-1216', 'milan-airport-bus',
]
const removedSchedule28 = ['milan-rinascente']

db.version(28).stores({}).upgrade(async (transaction) => {
  const schedule = transaction.table<ScheduleItem, string>('schedule')
  const expenses = transaction.table<Expense, string>('expenses')
  const attachments = transaction.table<Attachment, string>('attachments')
  const now = Date.now()
  // 가지 않은 예정 일정은 지운다. 거기 붙여 둔 바우처·티켓이 있으면 새 야경 일정으로 옮겨 그대로 보이게 한다.
  for (const attachment of await attachments.where('scheduleId').equals('milan-rinascente').toArray()) {
    await attachments.update(attachment.id, { scheduleId: 'milan-duomo-brera-night', updatedAt: now })
  }
  for (const id of removedSchedule28) await schedule.delete(id)
  for (const item of scheduleSeed) {
    if (addedSchedule28.includes(item.id)) {
      if (!(await schedule.get(item.id))) await schedule.put({ ...item, updatedAt: now })
      continue
    }
    const existing = await schedule.get(item.id)
    if (!existing) continue
    const changes: Partial<ScheduleItem> = {}
    if (existing.order !== item.order) changes.order = item.order
    // 우피치는 09:15 입장에 10:30까지 봤다. 예전에 저장된 종료 시각(11:15)일 때만 고친다.
    if (item.id === 'uffizi-gallery' && existing.endTime === '11:15' && item.endTime !== '11:15') {
      changes.endTime = item.endTime
      changes.detail = item.detail
    }
    // 피렌체 → 밀라노 기차는 10분 지연 운행이었다. 안내 문구에 아직 없을 때만 더한다.
    if (item.id === 'train-milan' && !(existing.detail ?? '').includes('10분 지연')) {
      changes.detail = item.detail
    }
    // 숙소 체크인은 16:28에 했다. 시각을 비워 둔 기기만 채운다.
    if (item.id === 'milan-in' && !existing.startTime) {
      changes.startTime = item.startTime
      changes.detail = item.detail
    }
    if (Object.keys(changes).length) await schedule.update(item.id, { ...changes, updatedAt: now })
  }
  for (const expense of seedExpenses) {
    if (!addedExpenses28.includes(expense.id)) continue
    if (!(await expenses.get(expense.id))) await expenses.put({ ...expense, updatedAt: now })
  }
})

// 2026-12-16 밀라노 지하철 2회 중 1회는 현금 €2.00으로 냈다(카드는 시내 이동 1회 €2.20).
// 한 건으로 잡아 둔 '지하철 2회 €4.40 카드'를 두 건으로 나누고, Pam 마트 일정 안내 문구도 실제 결제대로 맞춘다.
// 이미 나눠 두었거나 직접 고친 금액은 건드리지 않는다.
const addedExpenses29 = ['milan-metro-1216-cash']

db.version(29).stores({}).upgrade(async (transaction) => {
  const schedule = transaction.table<ScheduleItem, string>('schedule')
  const expenses = transaction.table<Expense, string>('expenses')
  const now = Date.now()
  // 아직 '2회 €4.40 카드' 한 건으로 남아 있는 기기만 1회 €2.20 카드로 고친다.
  const metro = seedExpenses.find((item) => item.id === 'milan-metro-1216')
  const existing = await expenses.get('milan-metro-1216')
  if (metro && existing && existing.amount === 4.4 && existing.paymentMethod === 'card') {
    await expenses.update('milan-metro-1216', { amount: metro.amount, title: metro.title, note: metro.note, updatedAt: now })
  }
  for (const expense of seedExpenses) {
    if (!addedExpenses29.includes(expense.id)) continue
    if (!(await expenses.get(expense.id))) await expenses.put({ ...expense, updatedAt: now })
  }
  // 일정 상세에 남아 있는 '지하철 2회 카드 €4.40' 문구만 새 내역으로 바꾼다.
  const pam = scheduleSeed.find((item) => item.id === 'milan-pam-mart')
  const pamExisting = await schedule.get('milan-pam-mart')
  if (pam && pamExisting && (pamExisting.detail ?? '').includes('지하철 2회 카드 €4.40')) {
    await schedule.update('milan-pam-mart', { detail: pam.detail, updatedAt: now })
  }
})

// 2026-12-18~19 로바니에미 현금 지출 2건: 12/18 마트 장보기 €8.15, 12/19 Café Koti 캐리어 overnight 보관 €5.00.
// 12/19 Café Koti 체크아웃 일정에 아직 보관 안내가 없으면 현재 시드와 같은 문구로 채운다(직접 고친 문구는 유지).
// 같은 ID가 이미 있으면 건너뛰어 로컬 수정을 덮어쓰지 않는다.
const addedExpenses30 = ['rov-mart-1218', 'rov-koti-luggage-1219']

db.version(30).stores({}).upgrade(async (transaction) => {
  const schedule = transaction.table<ScheduleItem, string>('schedule')
  const expenses = transaction.table<Expense, string>('expenses')
  const now = Date.now()
  for (const expense of seedExpenses) {
    if (!addedExpenses30.includes(expense.id)) continue
    if (!(await expenses.get(expense.id))) await expenses.put({ ...expense, updatedAt: now })
  }
  const checkout = scheduleSeed.find((item) => item.id === 'rov-out-first')
  const checkoutExisting = await schedule.get('rov-out-first')
  if (checkout && checkoutExisting && !checkoutExisting.detail) {
    await schedule.update('rov-out-first', { detail: checkout.detail, updatedAt: now })
  }
})

// 2026-12-19: 12/18 Lapland Explorers 오로라 헌트 버스 투어가 기상 악화로 취소되어 취소된 지출(€95.95 카드)을 가계부에서 뺀다.
// 같은 날 확정된 Polar Lapland 오로라 그룹 투어(€119.00 카드)를 넣고, 12/19 일정에도 추가한다.
// 12/18 취소된 투어 일정은 지우지 않고 제목 앞 [취소]와 환불 안내 문구로 남긴다(직접 고친 제목은 건드리지 않음).
// 12/19 항목을 끼워 넣느라 뒤 항목의 순서가 밀리므로 시드 순서로 다시 매긴다.
// 같은 ID가 이미 있으면 건너뛰어 로컬 수정을 덮어쓰지 않는다.
const addedExpenses31 = ['aurora-polar-lapland-1219']
const removedExpenses31 = ['aurora-lapland']
const addedSchedule31 = ['aurora-polar-lapland-1219']

db.version(31).stores({}).upgrade(async (transaction) => {
  const schedule = transaction.table<ScheduleItem, string>('schedule')
  const expenses = transaction.table<Expense, string>('expenses')
  const now = Date.now()
  for (const id of removedExpenses31) await expenses.delete(id)
  for (const expense of seedExpenses) {
    if (!addedExpenses31.includes(expense.id)) continue
    if (!(await expenses.get(expense.id))) await expenses.put({ ...expense, updatedAt: now })
  }
  for (const item of scheduleSeed) {
    if (addedSchedule31.includes(item.id)) {
      if (!(await schedule.get(item.id))) await schedule.put({ ...item, updatedAt: now })
      continue
    }
    const existing = await schedule.get(item.id)
    if (!existing) continue
    const changes: Partial<ScheduleItem> = {}
    if (existing.order !== item.order) changes.order = item.order
    // 취소된 Lapland Explorers 투어는 아직 [취소] 표시가 없는 기기만 새 문구로 바꾼다.
    if (item.id === 'aurora-lapland' && !existing.title.startsWith('[취소]')) {
      changes.title = item.title
      changes.detail = item.detail
      changes.status = item.status
      changes.voucher = item.voucher
    }
    if (Object.keys(changes).length) await schedule.update(item.id, { ...changes, updatedAt: now })
  }
})

// 2026-12-17 밀라노 지출 2건(도시세 €9.50 현금 · Officina del Riso 점심 €13.75 현금)과 12/19 Santa's Husky Rides(€65.50 카드)를 가계부에 반영한다.
// milan-tax는 예상치(13,676원 · onsite · 카드)로 남아 있는 기기만 실제 납부(€9.50 현금)로 바꾼다(직접 고친 값은 유지).
// 12/17 점심과 12/19 허스키 일정을 끼워 넣느라 뒤 항목의 순서가 밀리므로 시드 순서로 다시 매긴다.
// 같은 ID가 이미 있으면 건너뛰어 로컬 수정을 덮어쓰지 않는다.
const addedExpenses32 = ['milan-officina-riso-lunch', 'rov-husky-1219']
const addedSchedule32 = ['milan-officina-riso-lunch', 'rov-husky-1219']

db.version(32).stores({}).upgrade(async (transaction) => {
  const schedule = transaction.table<ScheduleItem, string>('schedule')
  const expenses = transaction.table<Expense, string>('expenses')
  const now = Date.now()
  // 아직 예상치(원화 13,676원 · 현장 결제)로 남아 있는 기기만 실제 납부 내역으로 바꾼다.
  const milanTax = seedExpenses.find((item) => item.id === 'milan-tax')
  const taxExisting = await expenses.get('milan-tax')
  if (milanTax && taxExisting && taxExisting.currency === 'KRW' && taxExisting.paymentStatus === 'onsite') {
    await expenses.update('milan-tax', {
      date: milanTax.date, title: milanTax.title, currency: milanTax.currency, amount: milanTax.amount,
      paymentStatus: milanTax.paymentStatus, paymentMethod: milanTax.paymentMethod, refundPolicy: milanTax.refundPolicy,
      note: milanTax.note, krwAmount: milanTax.krwAmount, updatedAt: now,
    })
  }
  for (const expense of seedExpenses) {
    if (!addedExpenses32.includes(expense.id)) continue
    if (!(await expenses.get(expense.id))) await expenses.put({ ...expense, updatedAt: now })
  }
  for (const item of scheduleSeed) {
    if (addedSchedule32.includes(item.id)) {
      if (!(await schedule.get(item.id))) await schedule.put({ ...item, updatedAt: now })
      continue
    }
    const existing = await schedule.get(item.id)
    if (!existing) continue
    const changes: Partial<ScheduleItem> = {}
    if (existing.order !== item.order) changes.order = item.order
    // 체크아웃 일정에 아직 도시세 안내가 없는 기기만 시드 문구로 바꾼다(직접 고친 문구는 유지).
    if (item.id === 'milan-out' && (existing.detail ?? '') === '10:30 체크아웃 · 짐은 첸트랄레역 KiPoint에 맡기고 관광') {
      changes.detail = item.detail
    }
    if (Object.keys(changes).length) await schedule.update(item.id, { ...changes, updatedAt: now })
  }
})

// 2026-12-19 12/19 지출 4건(Santa's Pets 입장권 €15 현금 · 연어 스테이크 €33.50 카드 · 시내버스 왕복 €6.60 카드 · K-Supermarket 장보기 €10 카드)을 가계부에 반영한다.
// 취소된 12/19 Polar Lapland 오로라 투어(€119)는 환불 입금이 확정될 때까지 지출을 그대로 둔다.
// 12/17~19 빠진 일정(밀라노 두오모·라 리나센테·숙소 짐 찾기, 12/18 마트·Café Koti 사우나, 12/19 산타클로스 마을·Santa's Pets·연어 스테이크·K-Supermarket)을 넣는다.
// 12/19 오로라 투어 일정은 지우지 않고 [취소] 표시·pending·voucher:false로 남긴다(직접 고친 제목은 건드리지 않음).
// 12/17 체크아웃 안내의 짐 보관 문구가 아직 옛 문구(KiPoint)인 기기만 실제 흐름(숙소에 맡기고 돌아와 찾음)으로 바꾼다.
// 항목을 끼워 넣느라 뒤 항목의 순서가 밀리므로 모든 일정 order를 시드 순서로 다시 매긴다.
// 같은 ID가 이미 있으면 건너뛰어 로컬 수정을 덮어쓰지 않는다.
const addedExpenses33 = ['rov-santas-pets-1219', 'rov-salmon-1219', 'rov-bus-1219', 'rov-ksupermarket-1219']
const addedSchedule33 = [
  'milan-duomo-1217', 'milan-rinascente-1217', 'milan-luggage-pickup-1217',
  'rov-mart-1218', 'rov-koti-sauna-1218',
  'rov-santa-village-1219', 'rov-santas-pets-1219', 'rov-salmon-1219', 'rov-ksupermarket-1219',
]

db.version(33).stores({}).upgrade(async (transaction) => {
  const schedule = transaction.table<ScheduleItem, string>('schedule')
  const expenses = transaction.table<Expense, string>('expenses')
  const now = Date.now()
  for (const expense of seedExpenses) {
    if (!addedExpenses33.includes(expense.id)) continue
    if (!(await expenses.get(expense.id))) await expenses.put({ ...expense, updatedAt: now })
  }
  for (const item of scheduleSeed) {
    if (addedSchedule33.includes(item.id)) {
      if (!(await schedule.get(item.id))) await schedule.put({ ...item, updatedAt: now })
      continue
    }
    const existing = await schedule.get(item.id)
    if (!existing) continue
    const changes: Partial<ScheduleItem> = {}
    if (existing.order !== item.order) changes.order = item.order
    // 취소된 12/19 Polar Lapland 투어는 아직 [취소] 표시가 없는 기기만 새 문구로 바꾼다.
    if (item.id === 'aurora-polar-lapland-1219' && !existing.title.startsWith('[취소]')) {
      changes.title = item.title
      changes.detail = item.detail
      changes.status = item.status
      changes.voucher = item.voucher
    }
    // 12/17 체크아웃 안내가 옛 문구(KiPoint 보관)로 남아 있는 기기만 새 문구로 바꾼다(직접 고친 문구는 유지).
    if (item.id === 'milan-out' && existing.detail === '10:30 체크아웃 · 숙박세(도시세) €9.50 현금 납부 · 짐은 첸트랄레역 KiPoint에 맡기고 관광') {
      changes.detail = item.detail
    }
    if (Object.keys(changes).length) await schedule.update(item.id, { ...changes, updatedAt: now })
  }
})

db.version(34).stores({}).upgrade(async (transaction) => {
  const schedule = transaction.table<ScheduleItem, string>('schedule')
  const expenses = transaction.table<Expense, string>('expenses')
  const now = Date.now()
  for (const id of removedExpenses34) await expenses.delete(id)
  for (const expense of seedExpenses) {
    if (!addedExpenses34.includes(expense.id)) continue
    if (!(await expenses.get(expense.id))) await expenses.put({ ...expense, updatedAt: now })
  }
  for (const item of scheduleSeed) {
    if (addedSchedule34.includes(item.id)) {
      if (!(await schedule.get(item.id))) await schedule.put({ ...item, updatedAt: now })
      continue
    }
    const existing = await schedule.get(item.id)
    if (!existing || existing.order === item.order) continue
    await schedule.update(item.id, { order: item.order, updatedAt: now })
  }
})

// 2026-12-20: 12/20 지출 2건(Book Lapland Super Bus €219.00 카드 · Ravintola Roka Street Bistro 점심 €33.40 카드)을 가계부에 반영한다.
// 환불 입금을 기다리던 12/19 Polar Lapland €119.00 카드(aurora-polar-lapland-1219)는 사용자 지시로 가계부에서 뺀다(일정의 취소 기록은 그대로 둔다).
// 12/20 일정에 Ounasvaara 전망대·Roka 점심·Book Lapland Super Bus 투어(17:30)를 넣는다. 예약번호는 넣지 않는다.
// 항목을 끼워 넣느라 뒤 항목의 순서가 밀리므로 모든 일정 order를 시드 순서로 다시 매긴다.
// 같은 ID가 이미 있으면 건너뛰어 로컬 수정을 덮어쓰지 않는다.
const addedExpenses34 = ['aurora-book-lapland-1220', 'rov-roka-1220']
const removedExpenses34 = ['aurora-polar-lapland-1219']
const addedSchedule34 = ['rov-ounasvaara-1220', 'rov-roka-1220', 'aurora-book-lapland-1220']

// 2026-12-21: 12/21 지출 2건(로바니에미 시내버스 Waltti Mobiili 앱 존A 60분권 €3.30 카드 · 산타스 되네르 케밥 점심 €17.92 현금)을 가계부에 반영한다.
// 12/21 일정에 산타스 되네르 케밥(점심)을 넣고, VR 기차 안내가 아직 VR 기차인 기기의 문구를 IC 34 좌석 안내로 바꾼다. 예약번호·QR은 넣지 않는다.
// 항목을 끼워 넣느라 뒤 항목의 순서가 밀리므로 모든 일정 order를 시드 순서로 다시 매긴다.
// 같은 ID가 이미 있으면 건너뛰어 로컬 수정을 덮어쓰지 않는다. 지우는 항목은 없다.
const addedExpenses35 = ['rov-bus-1221', 'rov-santas-doner-1221']
const addedSchedule35 = ['rov-santas-doner-1221']

db.version(35).stores({}).upgrade(async (transaction) => {
  const schedule = transaction.table<ScheduleItem, string>('schedule')
  const expenses = transaction.table<Expense, string>('expenses')
  const now = Date.now()
  for (const expense of seedExpenses) {
    if (!addedExpenses35.includes(expense.id)) continue
    if (!(await expenses.get(expense.id))) await expenses.put({ ...expense, updatedAt: now })
  }
  for (const item of scheduleSeed) {
    if (addedSchedule35.includes(item.id)) {
      if (!(await schedule.get(item.id))) await schedule.put({ ...item, updatedAt: now })
      continue
    }
    const existing = await schedule.get(item.id)
    if (!existing) continue
    const changes: Partial<ScheduleItem> = {}
    if (existing.order !== item.order) changes.order = item.order
    // 기차 안내가 아직 옛 문구('VR 기차')인 기기만 IC 34 좌석 정보로 바꾼다(직접 고친 문구는 유지).
    if (item.id === 'train-hel' && existing.detail === 'VR 기차') changes.detail = item.detail
    if (Object.keys(changes).length) await schedule.update(item.id, { ...changes, updatedAt: now })
  }
})

// 2026-12-22: 12/14 피렌체 3건의 동행 몫(총 €61)을 모두 받아 사용자 지시("피렌체 3개 다 받았어.")로 내 몫만 가계부에 남긴다.
// 카페 델 베로네 €14 → €7 현금, 비니 에 베키 사포리 €60 → €30 현금, 오스테리아 카페 이탈리아노 €48 → €24 카드.
// 아직 받을 예정 금액(14 · 60 · 48)으로 남아 있는 기기만 시드의 금액·메모로 바꾼다(직접 고친 값은 유지). 지우는 항목은 없다.
const settledShares36: Record<string, number> = { 'caffe-del-verone': 14, 'vini-e-vecchi-sapori': 60, 'osteria-caffe-italiano': 48 }

db.version(36).stores({}).upgrade(async (transaction) => {
  const expenses = transaction.table<Expense, string>('expenses')
  const now = Date.now()
  for (const expense of seedExpenses) {
    if (!(expense.id in settledShares36)) continue
    const existing = await expenses.get(expense.id)
    if (!existing || existing.amount !== settledShares36[expense.id]) continue
    await expenses.update(expense.id, { amount: expense.amount, note: expense.note, updatedAt: now })
  }
})

// 2026-12-22: 12/22 헬싱키 지출 4건(99 TopMeal €16.00 카드 · 스타벅스 미니컵 €20.50 카드 · Rams Roasters €6.50 카드 · HSL ABC권 €4.50 카드)과
// 12/22(day 14) 실제 동선 일정을 넣는다. AY041 귀국 항공편(flight-home)은 좌석·Bag Drop 등 공개 가능한 탑승 정보만 더하고 voucher:true로 바우처 탭에 띄운다(예약번호·QR·탑승권 PDF는 저장소에 넣지 않음).
// 12/14 피렌체 3곳 일정의 "받기로 해" 문구는 동행 몫 정산 완료로 바꾼다. 항목을 끼워 넣느라 뒤 항목의 순서가 밀리므로 모든 일정 order를 시드 순서로 다시 매긴다.
// 같은 ID가 이미 있으면 건너뛰어 로컬 수정을 덮어쓰지 않는다. 지우는 항목은 없다.
const addedExpenses37 = ['hel-topmeal-1222', 'hel-starbucks-minicup-1222', 'hel-rams-roasters-1222', 'hel-hsl-abc-1222']
const addedSchedule37 = [
  'hel-stockmann-1222', 'hel-senate-market-1222', 'hel-topmeal-1222', 'hel-starbucks-minicup-1222',
  'hel-rams-roasters-1222', 'hel-luggage-pickup-1222', 'hel-ksupermarket-1222',
  'hel-hsl-abc-1222', 'hel-train-airport-1222',
]

db.version(37).stores({}).upgrade(async (transaction) => {
  const schedule = transaction.table<ScheduleItem, string>('schedule')
  const expenses = transaction.table<Expense, string>('expenses')
  const now = Date.now()
  for (const expense of seedExpenses) {
    if (!addedExpenses37.includes(expense.id)) continue
    if (!(await expenses.get(expense.id))) await expenses.put({ ...expense, updatedAt: now })
  }
  for (const item of scheduleSeed) {
    if (addedSchedule37.includes(item.id)) {
      if (!(await schedule.get(item.id))) await schedule.put({ ...item, updatedAt: now })
      continue
    }
    const existing = await schedule.get(item.id)
    if (!existing) continue
    const changes: Partial<ScheduleItem> = {}
    if (existing.order !== item.order) changes.order = item.order
    // 체크아웃 안내가 아직 옛 문구('오전 · 17:35 헬싱키 출발')인 기기만 새 문구로 바꾼다.
    if (item.id === 'hel-out' && existing.detail === '오전 · 17:35 헬싱키 출발') changes.detail = item.detail
    // AY041 귀국 항공편은 아직 옛 시드 문구·항공편명이면 탑승 정보·AY041·voucher:true로 바꾼다(직접 고친 문구는 유지).
    if (item.id === 'flight-home') {
      if (existing.service === 'AY0041') changes.service = item.service
      if (!existing.detail || existing.detail === '다음 날 12:25 도착') changes.detail = item.detail
      if (existing.voucher !== true) changes.voucher = true
    }
    if (item.id === 'arrival-icn') {
      if (existing.service === 'AY0041') changes.service = item.service
      if (!existing.detail) changes.detail = item.detail
    }
    // 12/14 피렌체 3곳은 아직 "받기로 해" 문구가 남은 기기만 정산 완료 문구로 바꾼다.
    if (['florence-caffe-verone', 'florence-vini-vecchi-sapori', 'florence-osteria-caffe-italiano'].includes(item.id)
      && (existing.detail ?? '').includes('받기로 해')) {
      changes.detail = item.detail
    }
    if (Object.keys(changes).length) await schedule.update(item.id, { ...changes, updatedAt: now })
  }
})

// 2026-12-22: 동행 정산은 모두 완료된 상태(일 파이올로 €55·피렌체 3건 €61은 v36까지 반영)이고,
// 대기 중이던 12/22 지출 2건(마트 기념품 K-Supermarket Postitalo €91.50 카드 · Lumene Lip Glow Oil Balm 1 Sugar €10.50 카드)을 가계부에 더한다.
// 12/22(day 14) 일정에 공항 면세점(Lumene)을 넣고, K-Supermarket 장보기 안내에 카드 €91.50 금액을 붙인다.
// 항목을 끼워 넣어 뒤 항목의 순서가 밀리므로 모든 일정 order를 시드 순서로 다시 매긴다.
// 같은 ID가 이미 있으면 건너뛰어 로컬 수정을 덮어쓰지 않는다. 지우는 항목은 없다.
const addedExpenses38 = ['hel-ksupermarket-gifts-1222', 'hel-lumene-lipglow-1222']
const addedSchedule38 = ['hel-dutyfree-lumene-1222']

db.version(38).stores({}).upgrade(async (transaction) => {
  const schedule = transaction.table<ScheduleItem, string>('schedule')
  const expenses = transaction.table<Expense, string>('expenses')
  const now = Date.now()
  for (const expense of seedExpenses) {
    if (!addedExpenses38.includes(expense.id)) continue
    if (!(await expenses.get(expense.id))) await expenses.put({ ...expense, updatedAt: now })
  }
  for (const item of scheduleSeed) {
    if (addedSchedule38.includes(item.id)) {
      if (!(await schedule.get(item.id))) await schedule.put({ ...item, updatedAt: now })
      continue
    }
    const existing = await schedule.get(item.id)
    if (!existing) continue
    const changes: Partial<ScheduleItem> = {}
    if (existing.order !== item.order) changes.order = item.order
    // K-Supermarket 장보기 안내가 아직 금액 없는 옛 시드 문구인 기기만 새 문구로 바꾼다(직접 고친 문구는 유지).
    if (item.id === 'hel-ksupermarket-1222' && existing.detail === 'Postitalo, 중앙역 옆(Elielinaukio 2F) · 3,200㎡ 대형 매장 · 파제르 초콜릿·Jenkki 자일리톨·클라우드베리 잼(Lakkahillo)·Paulig 커피 등 선물 장보기') {
      changes.detail = item.detail
    }
    if (Object.keys(changes).length) await schedule.update(item.id, { ...changes, updatedAt: now })
  }
})

// 2026-12-22: 12/21 밤 헬싱키 야경 산책 3곳(에스플라나디 · 원로원 광장·헬싱키 대성당 · 우스펜스키 대성당)을 day 13의
// Hostel Diana Park 체크인(hel-in) 바로 뒤에 넣는다. 지출·가계부 항목은 늘지도 줄지도 않는다.
// 항목을 끼워 넣어 뒤 항목의 순서가 밀리므로 모든 일정 order를 시드 순서로 다시 매긴다.
// 같은 ID가 이미 있으면 건너뛰어 로컬 수정을 덮어쓰지 않는다. 지우는 항목은 없다.
const addedSchedule39 = ['hel-esplanadi-1221', 'hel-senate-square-1221', 'hel-uspenski-1221']

db.version(39).stores({}).upgrade(async (transaction) => {
  const schedule = transaction.table<ScheduleItem, string>('schedule')
  const now = Date.now()
  for (const item of scheduleSeed) {
    if (addedSchedule39.includes(item.id)) {
      if (!(await schedule.get(item.id))) await schedule.put({ ...item, updatedAt: now })
      continue
    }
    const existing = await schedule.get(item.id)
    if (!existing) continue
    if (existing.order !== item.order) await schedule.update(item.id, { order: item.order, updatedAt: now })
  }
})

db.on('populate', async () => {
  await db.schedule.bulkAdd(scheduleSeed)
  await seedLists(db.expenses, db.checklist)
})

async function seedLists(expenses: typeof db.expenses, checklist: typeof db.checklist) {
  await expenses.bulkAdd(seedExpenses)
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
