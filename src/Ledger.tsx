import { useState, type FormEvent } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { changeData, db } from './db'
import { Feedback, useAction } from './forms'
import { ExchangeCalc } from './ExchangeCalc'
import {
  categories, expenseInput, localDate, numberFormat, paymentLabels, refundLabels, toKrw, type Expense,
} from './models'
import styles from './Forms.module.css'

function totals(items: Expense[]) {
  let eurCents = 0
  let krw = 0
  let missing = 0
  for (const item of items) {
    if (item.currency === 'EUR') eurCents += Math.round(item.amount * 100)
    if (item.krwAmount === null) missing++
    else krw += item.krwAmount
  }
  return { eur: eurCents / 100, krw, missing }
}

export function Ledger() {
  const data = useLiveQuery(() => db.transaction('r', db.expenses, db.settings, async () => ({
    items: await db.expenses.orderBy('date').reverse().toArray(),
    rate: (await db.settings.get('defaultRate'))?.value,
  })))
  const [editing, setEditing] = useState<string | null>(null)
  const action = useAction()
  const total = totals(data?.items ?? [])
  const byDate = new Map<string, Expense[]>()
  for (const item of data?.items ?? []) {
    const group = byDate.get(item.date)
    if (group) group.push(item)
    else byDate.set(item.date, [item])
  }

  return <section className={styles.stack}>
    <h2 className={styles.title}>가계부</h2>
    <ExchangeCalc />
    {!data ? <p className={styles.muted}>지출을 불러오는 중이에요.</p> : <>
      <section className={styles.card} aria-label="지출 합계">
        <h3 className={styles.subtitle}>원화 환산 합계</h3>
        <strong className={styles.amount}>{numberFormat.format(total.krw)}원</strong>
        <p className={styles.muted}>EUR 지출 €{numberFormat.format(total.eur)}
          {total.missing > 0 && ` · 환율 미입력 ${total.missing}건`}</p>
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
                {numberFormat.format(sum.krw)}원 환산
                {sum.eur > 0 && ` · €${numberFormat.format(sum.eur)} 지출`}
                {sum.missing > 0 && ` · 미환산 ${sum.missing}건`}
              </span>
            </li>
          })}
        </ul>
      </section>
      <ExpenseForm defaultRate={data.rate} />
      <Feedback state={action} />
      <h3 className={styles.subtitle}>지출 내역</h3>
      {data.items.length === 0 && <p className={styles.muted}>등록된 지출이 없어요.</p>}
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
          <p className={styles.muted}>{categories[item.category]} · {paymentLabels[item.paymentStatus]}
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
      paymentStatus: fields.get('paymentStatus'), refundPolicy: fields.get('refundPolicy'), note: String(fields.get('note') ?? '').trim() || undefined,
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
    </div>
    <label className={styles.field}>메모<textarea name="note" rows={2} maxLength={2000} defaultValue={item?.note} /></label>
    <div className={styles.row}>
      <button className={styles.button} disabled={action.busy}>지출 저장</button>
      {onClose && <button type="button" className={styles.secondary} onClick={onClose}>취소</button>}
    </div>
    <Feedback state={action} />
  </form>
}
