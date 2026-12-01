import { useEffect, useRef, useState } from 'react'
import { NavLink, Route, Routes, useSearchParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { useRegisterSW } from 'virtual:pwa-register/react'
import {
  BedDouble, CalendarDays, CircleAlert, ClipboardList, Clock3, Map, MapPin,
  Plane, Snowflake, Ticket, TrainFront, Wallet, Wifi, WifiOff,
} from 'lucide-react'
import { db } from './db'
import { tripDays, type ScheduleItem } from './trip'
import styles from './App.module.css'

const tabs = [
  { path: '/', label: '일정', Icon: CalendarDays },
  { path: '/map', label: '지도', Icon: Map },
  { path: '/vouchers', label: '바우처', Icon: Ticket },
  { path: '/ledger', label: '가계부', Icon: Wallet },
  { path: '/checklist', label: '준비물', Icon: ClipboardList },
]

const itemTypes = {
  flight: { label: '항공', Icon: Plane },
  train: { label: '기차', Icon: TrainFront },
  lodging: { label: '숙소', Icon: BedDouble },
  wait: { label: '대기', Icon: Clock3 },
}

const statusLabels = { confirmed: '확정', pending: '미정', urgent: '긴급' }

function getTodayDay() {
  const now = new Date()
  if (now.getFullYear() === 2026 && now.getMonth() === 11) {
    return tripDays.find((day) => day.calendarDay === now.getDate())?.day ?? 1
  }
  return 1
}

export function App() {
  const [params, setParams] = useSearchParams()
  const selectedDay = tripDays.find((day) => String(day.day) === params.get('day'))
    ?? tripDays[getTodayDay() - 1]
  const [online, setOnline] = useState(navigator.onLine)
  const { offlineReady: [offlineReady], needRefresh: [needRefresh], updateServiceWorker } = useRegisterSW()
  const data = useLiveQuery(async () => {
    try {
      return { items: await db.schedule.toCollection().sortBy('order'), error: false }
    } catch (error) {
      console.error('일정 저장소를 불러오지 못했습니다.', error)
      return { items: [], error: true }
    }
  })

  useEffect(() => {
    const syncOnline = () => setOnline(navigator.onLine)
    window.addEventListener('online', syncOnline)
    window.addEventListener('offline', syncOnline)
    return () => {
      window.removeEventListener('online', syncOnline)
      window.removeEventListener('offline', syncOnline)
    }
  }, [])

  const items = data?.items ?? []
  const urgent = items.find((item) => item.status === 'urgent')
  const selectedItems = items.filter((item) => item.day === selectedDay.day)
  const search = `?day=${selectedDay.day}`

  return (
    <div className={styles.app}>
      <header className={styles.hero}>
        <div className={styles.brand}>
          <span className={styles.brandIcon}><Snowflake size={19} aria-hidden="true" /></span>
          <span className={styles.brandDates}>2026.12.09–12.23</span>
          <span className={styles.connection} role="status">
            {online ? <Wifi size={15} aria-hidden="true" /> : <WifiOff size={15} aria-hidden="true" />}
            {online ? (offlineReady ? '오프라인 준비 완료' : '온라인') : '오프라인'}
          </span>
        </div>
        <h1>유럽 겨울 여행</h1>
        <p>이탈리아 · 핀란드 <span aria-hidden="true">/</span> 15일</p>
      </header>

      <main className={styles.main}>
        {needRefresh && (
          <div className={styles.notice} role="status">
            새 버전이 준비됐어요.
            <button type="button" onClick={() => void updateServiceWorker(true)}>새로고침</button>
          </div>
        )}
        <Routes>
          <Route path="/" element={
            <>
              {urgent && (
                <button className={styles.alert} type="button" onClick={() => setParams({ day: String(urgent.day) })}>
                  <CircleAlert size={19} aria-hidden="true" />
                  <span><strong>긴급 확인</strong> · 12/19 로바니에미 숙소 공백</span>
                </button>
              )}
              <DayPicker selected={selectedDay.day} onSelect={(day) => setParams({ day: String(day) })} />
              <section className={styles.dayPanel} aria-labelledby="day-heading">
                <div className={styles.dayHeader} aria-live="polite">
                  <p><MapPin size={17} aria-hidden="true" />{selectedDay.city}</p>
                  <h2 id="day-heading">12월 {selectedDay.calendarDay}일 <span>({selectedDay.weekday})</span></h2>
                  <span className={styles.dayNumber}>DAY {String(selectedDay.day).padStart(2, '0')}</span>
                </div>
                {data?.error ? <p className={styles.empty} role="alert">일정을 불러오지 못했어요.</p>
                  : !data ? <p className={styles.empty} role="status">일정을 불러오는 중이에요.</p>
                  : selectedItems.length ? (
                    <ol className={styles.timeline}>
                      {selectedItems.map((item) => <li key={item.id}><ItemCard item={item} /></li>)}
                    </ol>
                  ) : <p className={styles.empty}>이날 등록된 일정이 없어요.</p>}
              </section>
            </>
          } />
          <Route path="/vouchers" element={
            <section aria-labelledby="voucher-heading">
              <h2 id="voucher-heading" className={styles.sectionTitle}>바우처</h2>
              {data?.error ? <p className={styles.empty} role="alert">바우처를 불러오지 못했어요.</p>
                : !data ? <p className={styles.empty} role="status">바우처를 불러오는 중이에요.</p>
                : <ul className={styles.vouchers}>
                  {items.filter((item) => item.voucher).map((item) => (
                    <li key={item.id}><ItemCard item={item} showDate /></li>
                  ))}
                </ul>}
            </section>
          } />
          <Route path="/map" element={<PendingSection title="지도" detail="도시별 오프라인 지도 다운로드는 준비 중이에요." />} />
          <Route path="/ledger" element={<PendingSection title="가계부" detail="지출 입력과 환율 계산은 준비 중이에요." />} />
          <Route path="/checklist" element={<PendingSection title="준비물" detail="여행 준비물 체크리스트는 준비 중이에요." />} />
          <Route path="*" element={
            <section><h2>페이지를 찾을 수 없어요.</h2><NavLink to="/">일정으로 돌아가기</NavLink></section>
          } />
        </Routes>
      </main>

      <footer className={styles.footer}>
        <nav aria-label="주 메뉴" className={styles.tabBar}>
          {tabs.map(({ path, label, Icon }) => (
            <NavLink key={path} end to={{ pathname: path, search }}
              className={({ isActive }) => isActive ? styles.activeTab : undefined}>
              <Icon size={21} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
      </footer>
    </div>
  )
}

function DayPicker({ selected, onSelect }: { selected: number, onSelect: (day: number) => void }) {
  const active = useRef<HTMLButtonElement>(null)
  const strip = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const button = active.current
    const container = strip.current
    if (button && container) {
      const left = button.offsetLeft - (container.clientWidth - button.offsetWidth) / 2
      container.scrollTo({ left })
    }
  }, [selected])

  return (
    <section aria-labelledby="date-picker-heading" className={styles.picker}>
      <div className={styles.pickerHeading}>
        <h2 id="date-picker-heading">여행 일정</h2>
        <label className={styles.quickDate}>
          <CalendarDays size={16} aria-hidden="true" />
          <span className={styles.srOnly}>날짜 바로 선택</span>
          <select value={selected} onChange={(event) => onSelect(Number(event.currentTarget.value))}>
            {tripDays.map(({ day, calendarDay, weekday }) => (
              <option key={day} value={day}>12/{calendarDay} ({weekday})</option>
            ))}
          </select>
        </label>
      </div>
      <div ref={strip} className={styles.dayStrip}>
        {tripDays.map(({ day, calendarDay, weekday }) => (
          <button key={day} ref={day === selected ? active : undefined} type="button"
            aria-label={`Day ${day}, 12월 ${calendarDay}일`} aria-pressed={day === selected} onClick={() => onSelect(day)}>
            <span>{weekday}</span>
            <strong>{calendarDay}</strong>
          </button>
        ))}
      </div>
    </section>
  )
}

function ItemCard({ item, showDate = false }: { item: ScheduleItem, showDate?: boolean }) {
  const { label, Icon } = itemTypes[item.type]
  return (
    <article className={styles.item}>
      <span className={styles.itemIcon}><Icon size={20} aria-hidden="true" /></span>
      <div className={styles.itemBody}>
        <div className={styles.itemMeta}>
          {showDate && <time dateTime={item.date}>12/{tripDays[item.day - 1].calendarDay}</time>}
          <span>{label}</span>
          {item.startTime && <span>{item.startTime}{item.endTime ? `–${item.endTime}` : ''}</span>}
          {item.service && <span className={styles.service}>{item.service}</span>}
        </div>
        <h3>{item.title}</h3>
        {item.detail && <p>{item.detail}</p>}
        {showDate && item.refCode && <p className={styles.reference}>예약번호 {item.refCode}</p>}
      </div>
      <span className={`${styles.status} ${styles[item.status]}`}>{statusLabels[item.status]}</span>
    </article>
  )
}

function PendingSection({ title, detail }: { title: string, detail: string }) {
  return (
    <section>
      <h2 className={styles.sectionTitle}>{title}</h2>
      <p className={styles.empty}>{detail}</p>
    </section>
  )
}
