import { useState, type FormEvent } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { changeData, db } from './db'
import { Feedback, useAction } from './forms'
import { ExchangeCalc } from './ExchangeCalc'
import {
  categories, eurKrwRate, expenseInput, localDate, numberFormat, paymentLabels, paymentMethodOf, paymentMethods, refundLabels, toKrw, type Expense, type PaymentMethod,
} from './models'
import styles from './Forms.module.css'

// 원화(KRW) 지출과 유로(EUR) 지출을 원화로 환산한 금액을 함께 계산한다.
// 유로 지출에 이미 원화 금액(krwAmount)이 들어 있으면 그 값을 쓰고(중복 환산 방지),
// 환율이 비어 있는 유로 지출만 고정 기준 환율(eurKrwRate, 1€ = 1,450원)로 환산한다.
// 환산한 유로 합계는 한 번만 반올림해 개별 반올림 오차가 쌓이지 않게 한다.
function totals(items: Expense[]) {
  let eurCents = 0
  let krwOnly = 0
  let eurRatedKrw = 0
  let eurUnratedCents = 0
  let missing = 0
  for (const item of items) {
    if (item.currency === 'KRW') {
      krwOnly += item.krwAmount ?? item.amount
      continue
    }
    const cents = Math.round(item.amount * 100)
    eurCents += cents
    if (item.krwAmount === null) {
      eurUnratedCents += cents
      missing++
    } else {
      eurRatedKrw += item.krwAmount
    }
  }
  const eurKrw = eurRatedKrw + Math.round(eurUnratedCents * eurKrwRate / 100)
  return { eur: eurCents / 100, krwOnly, eurKrw, krwEquivalent: krwOnly + eurKrw, missing }
}

// 전체 합계와 함께 카드·현금 각각의 합계·건수를 낸다. 결제수단이 없는 예전 지출은 카드로 센다.
function splitByPaymentMethod(items: Expense[]) {
  const groups: Record<PaymentMethod, Expense[]> = { card: [], cash: [] }
  for (const item of items) groups[paymentMethodOf(item)].push(item)
  return {
    card: totals(groups.card), cash: totals(groups.cash),
    count: { all: items.length, card: groups.card.length, cash: groups.cash.length },
  }
}

export function Ledger() {
  const data = useLiveQuery(() => db.transaction('r', db.expenses, db.settings, async () => ({
    items: await db.expenses.orderBy('date').reverse().toArray(),
    rate: (await db.settings.get('defaultRate'))?.value,
  })))
  const [editing, setEditing] = useState<string | null>(null)
  const [filter, setFilter] = useState<PaymentMethod | 'all'>('all')
  const action = useAction()
  const total = totals(data?.items ?? [])
  const methods = splitByPaymentMethod(data?.items ?? [])
  const shown = !data ? [] : filter === 'all' ? data.items : data.items.filter((item) => paymentMethodOf(item) === filter)
  const byDate = new Map<string, Expense[]>()
  for (const item of shown) {
    const group = byDate.get(item.date)
    if (group) group.push(item)
    else byDate.set(item.date, [item])
  }

  return <section className={styles.stack}>
    <h2 className={styles.title}>가계부</h2>
    {!data ? <p className={styles.muted}>지출을 불러오는 중이에요.</p> : <>
      <section className={styles.card} aria-label="지출 합계">
        <h3 className={styles.subtitle}>총 지출 (원화 환산)</h3>
        <strong className={styles.amount}>약 {numberFormat.format(total.krwEquivalent)}원</strong>
        <p className={styles.muted}>
          원화 지출 {numberFormat.format(total.krwOnly)}원 + EUR 지출 €{numberFormat.format(total.eur)}
          {total.eur > 0 && ` (약 ${numberFormat.format(total.eurKrw)}원)`}
        </p>
        <p className={styles.muted}>
          {total.missing > 0
            ? `환율 미입력 ${total.missing}건은 기준 환율 1€ = ₩${numberFormat.format(eurKrwRate)}으로 환산`
            : '각 지출에 입력된 환율로 환산'}
        </p>
        <ul className={styles.list} aria-label="결제수단별 합계">
          {(['card', 'cash'] as const).map((key) => {
            const sum = methods[key]
            if (!methods.count[key]) return null
            return <li className={styles.listRow} key={key}>
              <span className={`${styles.badge} ${key === 'cash' ? styles.badgeCash : ''}`}>{paymentMethods[key]}</span>
              <span className={styles.muted}>
                {numberFormat.format(sum.krwEquivalent)}원 환산
                {sum.eur > 0 && ` · €${numberFormat.format(sum.eur)} 지출`}
                {sum.missing > 0 && ` · 환율 미입력 ${sum.missing}건`}
              </span>
            </li>
          })}
        </ul>
        {data.rate && total.missing > 0 ? <div className={styles.row}>
          <button className={styles.secondary} type="button" disabled={action.busy} onClick={() => void action.run(async () => {
            await changeData(async () => {
              const rate = (await db.settings.get('defaultRate'))?.value
              if (rate === undefined) return
              const items = await db.expenses.filter((item) => item.currency === 'EUR' && item.krwAmount === null).toArray()
              await db.expenses.bulkPut(items.map((item) => ({
                ...item, rate, krwAmount: toKrw({ ...item, rate }), updatedAt: Date.now(),
              })))
            })
          })}>미환산 지출에 기본 환율 적용</button>
        </div> : null}
        <ul className={styles.list} aria-label="카테고리별 합계">
          {Object.entries(categories).map(([key, label]) => {
            const group = data.items.filter((item) => item.category === key)
            if (!group.length) return null
            const sum = totals(group)
            return <li className={styles.listRow} key={key}>
              <span>{label}</span><span className={styles.muted}>
                {numberFormat.format(sum.krwEquivalent)}원 환산
                {sum.eur > 0 && ` · €${numberFormat.format(sum.eur)} 지출`}
                {sum.missing > 0 && ` · 환율 미입력 ${sum.missing}건`}
              </span>
            </li>
          })}
        </ul>
      </section>
      <ExchangeCalc />
      <ExpenseForm defaultRate={data.rate} />
      <Feedback state={action} />
      <div className={styles.between}>
        <h3 className={styles.subtitle}>지출 내역</h3>
        <div className={styles.chips} role="group" aria-label="결제수단 필터">
          {([['all', '전체'], ['card', '카드'], ['cash', '현금']] as const).map(([key, label]) =>
            <button key={key} type="button" className={`${styles.chip} ${filter === key ? styles.chipOn : ''}`}
              aria-pressed={filter === key} onClick={() => setFilter(key)}>{label} {methods.count[key]}</button>)}
        </div>
      </div>
      {data.items.length === 0 && <p className={styles.muted}>등록된 지출이 없어요.</p>}
      {data.items.length > 0 && shown.length === 0 && <p className={styles.muted}>
        {filter === 'all' ? '등록된' : paymentMethods[filter]} 지출이 없어요.</p>}
      {[...byDate].map(([date, items]) => <section className={styles.stack} key={date} aria-label={date}>
        <h4 className={styles.subtitle}><time dateTime={date}>{date}</time></h4>
        {items.map((item) => editing === item.id
        ? <ExpenseForm key={item.id} item={item} defaultRate={data.rate} onClose={() => setEditing(null)} />
        : <article className={styles.card} key={item.id}>
          <div className={styles.between}>
            <strong>{item.title}</strong>
            <strong className={styles.amount}>
              {item.currency === 'EUR' ? `€${numberFormat.format(item.amount)}` : `${numberFormat.format(item.amount)}원`}
            </strong>
          </div>
          <p className={styles.muted}>
            <span className={`${styles.badge} ${paymentMethodOf(item) === 'cash' ? styles.badgeCash : ''}`}>{paymentMethods[paymentMethodOf(item)]}</span>{' '}
            {categories[item.category]} · {paymentLabels[item.paymentStatus]}
            {item.refundPolicy !== 'na' && ` · ${refundLabels[item.refundPolicy]}`}
            {item.currency === 'EUR' && (item.krwAmount === null ? ' · 환율 미입력' : ` · ${numberFormat.format(item.krwAmount)}원`)}
          </p>
          {item.note && <p className={styles.muted}>{item.note}</p>}
          <div className={styles.row}>
            <button className={styles.secondary} type="button" aria-label={`${item.title} 수정`} onClick={() => setEditing(item.id)}>수정</button>
            <button className={styles.secondary} type="button" aria-label={`${item.title} 삭제`} disabled={action.busy}
              onClick={() => void action.run(() => changeData(() => db.expenses.delete(item.id)))}>삭제</button>
          </div>
        </article>)}
      </section>)}
    </>}
  </section>
}

function ExpenseForm({ item, defaultRate, onClose }: { item?: Expense, defaultRate?: number, onClose?: () => void }) {
  const [currency, setCurrency] = useState(item?.currency ?? 'EUR')
  const action = useAction()

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    const parsed = expenseInput.safeParse({
      date: fields.get('date'), title: fields.get('title'), category: fields.get('category'), currency,
      amount: Number(fields.get('amount')), rate: currency === 'EUR' && fields.get('rate') ? Number(fields.get('rate')) : undefined,
      paymentStatus: fields.get('paymentStatus'), paymentMethod: fields.get('paymentMethod') === 'cash' ? 'cash' : 'card', refundPolicy: fields.get('refundPolicy'), note: String(fields.get('note') ?? '').trim() || undefined,
    })
    const error = parsed.success ? undefined : parsed.error.issues[0].message
    void action.run(async () => {
      if (!parsed.success) throw new Error('InvalidExpense')
      const data = parsed.data
      await changeData(() => db.expenses.put({
        ...data, id: item?.id ?? crypto.randomUUID(), krwAmount: toKrw(data), updatedAt: Date.now(),
      }))
      if (onClose) onClose()
      else {
        form.reset()
        setCurrency('EUR')
      }
    }, error ?? '지출을 저장하지 못했어요.')
  }

  return <form className={styles.card} onSubmit={save}>
    <h3 className={styles.subtitle}>{item ? '지출 수정' : '지출 추가'}</h3>
    <label className={styles.field}>지출 이름<input name="title" required maxLength={160} defaultValue={item?.title} /></label>
    <div className={styles.grid}>
      <label className={styles.field}>날짜<input name="date" type="date" required defaultValue={item?.date ?? localDate()} /></label>
      <label className={styles.field}>카테고리<select name="category" defaultValue={item?.category ?? 'food'}>
        {Object.entries(categories).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select></label>
      <label className={styles.field}>통화<select name="currency" value={currency} onChange={(event) => setCurrency(event.currentTarget.value as Expense['currency'])}>
        <option value="EUR">EUR</option><option value="KRW">KRW</option>
      </select></label>
      <label className={styles.field}>금액<input name="amount" type="number" required min={currency === 'EUR' ? '0.01' : '1'}
        step={currency === 'EUR' ? '0.01' : '1'} max="1000000000" defaultValue={item?.amount} /></label>
      {currency === 'EUR' && <label className={styles.field}>환율 (1 EUR당 원화)
        <input name="rate" type="number" min="0.01" max="1000000" step="any" defaultValue={item ? item.rate : defaultRate} />
      </label>}
      <label className={styles.field}>결제 상태<select name="paymentStatus" defaultValue={item?.paymentStatus ?? 'paid'}>
        {Object.entries(paymentLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select></label>
      <label className={styles.field}>환불 조건<select name="refundPolicy" defaultValue={item?.refundPolicy ?? 'na'}>
        {Object.entries(refundLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select></label>
      <label className={styles.field}>결제수단<select name="paymentMethod" defaultValue={item ? paymentMethodOf(item) : 'card'}>
        {Object.entries(paymentMethods).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select></label>
    </div>
    <label className={styles.field}>메모<textarea name="note" rows={2} maxLength={2000} defaultValue={item?.note} /></label>
    <div className={styles.row}>
      <button className={styles.button} disabled={action.busy}>지출 저장</button>
      {onClose && <button type="button" className={styles.secondary} onClick={onClose}>취소</button>}
    </div>
    <Feedback state={action} />
  </form>
}
