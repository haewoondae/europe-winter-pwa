import { useState } from 'react'
import { ArrowLeftRight } from 'lucide-react'
import { eurKrwRate, numberFormat } from './models'
import styles from './Forms.module.css'

const quickEuro = [1, 5, 10, 20, 50]

function cleanAmount(value: string) {
  const filtered = value.replace(/[^\d.]/g, '')
  const [head, ...rest] = filtered.split('.')
  return rest.length ? `${head.slice(0, 9)}.${rest.join('').slice(0, 2)}` : head.slice(0, 9)
}

export function ExchangeCalc() {
  const [raw, setRaw] = useState('1')
  const [toKrw, setToKrw] = useState(true)
  const amount = Number(raw)
  const valid = raw !== '' && raw !== '.' && Number.isFinite(amount)
  const result = !valid ? (toKrw ? '₩–' : '€–')
    : toKrw
      ? `₩${numberFormat.format(Math.round(amount * eurKrwRate))}`
      : `€${numberFormat.format(Number((amount / eurKrwRate).toFixed(2)))}`

  return <section className={`${styles.card} ${styles.calcCard}`} aria-label="유로 환산 계산기">
    <div className={styles.between}>
      <h3 className={styles.subtitle}>유로 계산기</h3>
      <button type="button" className={styles.calcSwitch} onClick={() => { setToKrw(!toKrw); setRaw('') }}>
        <ArrowLeftRight size={14} aria-hidden /> {toKrw ? '원화로 계산' : '유로로 계산'}
      </button>
    </div>
    <div className={styles.calcRow}>
      <label className={styles.calcField}>
        <span className={styles.calcUnit} aria-hidden>{toKrw ? '€' : '₩'}</span>
        <input value={raw} inputMode="decimal" placeholder="0" aria-label={toKrw ? '유로 금액' : '원화 금액'}
          onChange={(event) => setRaw(cleanAmount(event.currentTarget.value))} />
      </label>
      <span className={styles.calcEq} aria-hidden>=</span>
      <output className={styles.calcResult} aria-live="polite">{result}</output>
    </div>
    {toKrw && <div className={styles.chips} aria-label="자주 쓰는 유로 금액">
      {quickEuro.map((value) => <button key={value} type="button"
        className={raw === String(value) ? `${styles.chip} ${styles.chipOn}` : styles.chip}
        onClick={() => setRaw(String(value))}>€{value}</button>)}
    </div>}
    <p className={styles.muted}>고정 평균 환율 1€ ≈ ₩{numberFormat.format(eurKrwRate)} 기준이에요. 실시간 환율이 아니고, 환전·카드 수수료는 따로 붙어요.</p>
  </section>
}
