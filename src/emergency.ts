import type { ScheduleItem } from './trip'

const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (value: string) => value.replace(/[&<>"']/g, (character) => entities[character])

export function buildEmergencyHtml(items: ScheduleItem[], days: { day: number, date: string, city: string }[]) {
  const itinerary = days.map(({ day, date, city }) => {
    const records = items.filter((item) => item.day === day).sort((a, b) => a.order - b.order)
    return `<section><h2>${escape(date)} · ${escape(city)}</h2>${records.length ? `<ul>${records.map((item) => {
      const time = [item.startTime, item.endTime].filter(Boolean).join('–')
      const status = { confirmed: '확정', pending: '미정', urgent: '긴급' }[item.status]
      const information = [item.service, item.detail, item.memo].filter((value): value is string => Boolean(value))
      const codes = [['예약번호', item.refCode], ['체크인 코드', item.checkInCode]]
      return `<li><strong>${escape([time, item.title].filter(Boolean).join(' · '))}</strong> <span>${status}</span>
        ${information.map((value) => `<p>${escape(value)}</p>`).join('')}
        ${codes.map(([label, value]) => value ? `<p>${escape(label!)} <b>${escape(value)}</b></p>` : '').join('')}</li>`
    }).join('')}</ul>` : '<p>등록된 일정 없음</p>'}</section>`
  }).join('')

  return `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>유럽 겨울 여행 · 비상용 일정</title><style>
  body{font:16px system-ui,sans-serif;color:#152f36;background:#f3f5f4;margin:auto;max-width:640px;padding:20px}
  section{background:white;border:1px solid #dce5e1;border-radius:12px;margin:14px 0;padding:14px}
  h1,h2,p{margin:0 0 8px}h2{font-size:1.07rem}ul{margin:0;padding-left:20px}li+li{margin-top:11px}
  li p{margin:4px 0;color:#40595d;overflow-wrap:anywhere}span{font-size:.82rem;color:#40595d}
  </style><main><h1>유럽 겨울 여행</h1><p>2026.12.09–12.23 · 비상용 일정</p>
  <section><h2>비상 연락처</h2><p>유럽 공통 긴급전화 <a href="tel:112">112</a></p>
  <p>대한민국 영사안전콜센터 <a href="tel:+82232100404">+82-2-3210-0404</a></p></section>
  ${itinerary}</main></html>`
}
