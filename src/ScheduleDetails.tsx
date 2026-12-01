import { useEffect, useState, type FormEvent } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { attachmentAccept, detectAttachment } from './attachments'
import { db, changeData } from './db'
import { downloadFile } from './files'
import { useAction, Feedback } from './forms'
import { attachmentMetadata, numberFormat, scheduleSchema, type Attachment } from './models'
import type { ScheduleItem, Status } from './trip'
import styles from './Forms.module.css'

export const statusLabels = { confirmed: '확정', pending: '미정', urgent: '긴급' } as const

export function ScheduleDetails({ item, booking = false }: { item: ScheduleItem, booking?: boolean }) {
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(false)

  return <details className={styles.details} open={open} onToggle={(event) => {
    setOpen(event.currentTarget.open)
    if (!event.currentTarget.open) setEditing(false)
  }}>
    <summary>{booking ? '예약 코드 · 첨부파일' : '일정 상세'}</summary>
    {open && <div className={styles.detailBody}>
      {booking && <BookingCodes item={item} />}
      {item.memo && !editing && <p className={styles.muted}>{item.memo}</p>}
      {editing
        ? <ScheduleEditor item={item} booking={booking} onClose={() => setEditing(false)} />
        : <div className={styles.row}><button className={styles.secondary} type="button"
          onClick={() => setEditing(true)}>{booking ? '예약 정보 수정' : '일정 수정'}</button></div>}
      {booking && <Attachments scheduleId={item.id} />}
    </div>}
  </details>
}

function ScheduleEditor({ item, booking, onClose }: { item: ScheduleItem, booking: boolean, onClose: () => void }) {
  const action = useAction()
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const status = fields.get('status') as Status
    const memo = String(fields.get('memo') ?? '').trim()
    const mapUrl = String(fields.get('mapUrl') ?? '').trim() || undefined
    const latitude = String(fields.get('lat') ?? '').trim()
    const longitude = String(fields.get('lng') ?? '').trim()
    const codes = booking ? {
      refCode: String(fields.get('refCode') ?? '').trim(),
      checkInCode: String(fields.get('checkInCode') ?? '').trim(),
    } : {}
    void action.run(async () => {
      const lat = latitude ? Number(latitude) : undefined
      const lng = longitude ? Number(longitude) : undefined
      if ((lat === undefined) !== (lng === undefined)
        || (lat !== undefined && (!Number.isFinite(lat) || Math.abs(lat) > 90))
        || (lng !== undefined && (!Number.isFinite(lng) || Math.abs(lng) > 180))) throw new Error('InvalidLocation')
      if (mapUrl && !['https:', 'http:'].includes(new URL(mapUrl).protocol)) throw new Error('InvalidMapUrl')
      await changeData(async () => {
        const scheduleFields = booking ? {} : {
          title: String(fields.get('title') ?? '').trim(),
          startTime: String(fields.get('startTime') ?? '') || undefined,
          endTime: String(fields.get('endTime') ?? '') || undefined,
          detail: String(fields.get('detail') ?? '').trim() || undefined,
          mapUrl, lat, lng,
        }
        const changes = { status, memo, ...codes, ...scheduleFields, updatedAt: Date.now() }
        scheduleSchema.parse({ ...item, ...changes })
        if (!await db.schedule.update(item.id, changes)) {
          throw new Error('MissingSchedule')
        }
      })
      onClose()
    }, '일정을 저장하지 못했어요. 입력한 항목을 확인해 주세요.')
  }

  return <form className={styles.stack} onSubmit={save}>
    {!booking && <>
      <label className={styles.field}>일정 제목<input name="title" required maxLength={160} defaultValue={item.title} /></label>
      <div className={styles.grid}>
        <label className={styles.field}>시작 시간<input name="startTime" type="time" defaultValue={item.startTime} /></label>
        <label className={styles.field}>종료 시간<input name="endTime" type="time" defaultValue={item.endTime} /></label>
      </div>
      <label className={styles.field}>일정 안내<textarea name="detail" rows={2} maxLength={1000} defaultValue={item.detail} /></label>
    </>}
    <label className={styles.field}>예약 상태<select defaultValue={item.status} name="status">
      {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
    </select></label>
    {booking && <div className={styles.grid}>
      <label className={styles.field}>예약번호<input name="refCode" maxLength={160} defaultValue={item.refCode} /></label>
      <label className={styles.field}>체크인 코드<input name="checkInCode" maxLength={160} defaultValue={item.checkInCode} /></label>
    </div>}
    <label className={styles.field}>일정 메모<textarea name="memo" rows={2} maxLength={2000} defaultValue={item.memo} /></label>
    {!booking && <>
      <label className={styles.field}>장소 링크<input name="mapUrl" type="url" maxLength={2000} defaultValue={item.mapUrl} /></label>
      <div className={styles.grid}>
        <label className={styles.field}>위도<input name="lat" type="number" min="-90" max="90" step="any" defaultValue={item.lat} /></label>
        <label className={styles.field}>경도<input name="lng" type="number" min="-180" max="180" step="any" defaultValue={item.lng} /></label>
      </div>
    </>}
    <div className={styles.row}>
      <button className={styles.button} disabled={action.busy}>저장</button>
      <button className={styles.secondary} type="button" onClick={onClose}>취소</button>
    </div>
    <Feedback state={action} />
  </form>
}

function BookingCodes({ item }: { item: ScheduleItem }) {
  const action = useAction()
  const codes = [['예약번호', item.refCode], ['체크인 코드', item.checkInCode]]
  if (!item.refCode && !item.checkInCode) return <p className={styles.muted}>등록된 예약 코드가 없어요.</p>
  return <div className={styles.stack}>
    {codes.map(([label, value]) => value && <div className={styles.between} key={label}>
      <div><p className={styles.muted}>{label}</p><strong className={styles.bookingCode}>{value}</strong></div>
      <button className={styles.secondary} type="button" aria-label={`${label} 복사`} onClick={() => void action.run(async () => {
        await navigator.clipboard.writeText(value)
        return `${label}를 복사했어요.`
      }, '자동 복사할 수 없어요. 코드를 길게 눌러 복사해 주세요.')}>복사</button>
    </div>)}
    <Feedback state={action} />
  </div>
}

function Attachments({ scheduleId }: { scheduleId: string }) {
  const files = useLiveQuery(() => db.attachments.where('scheduleId').equals(scheduleId).sortBy('updatedAt'), [scheduleId])
  const [preview, setPreview] = useState<string>()
  const action = useAction()

  function attach(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const selected = new FormData(form).getAll('files').filter((file): file is File => file instanceof File && file.size > 0)
    void action.run(async () => {
      if (!selected.length) throw new Error('EmptyAttachment')
      const entries: Attachment[] = []
      for (const file of selected) {
        const mime = await detectAttachment(file)
        if (!mime) throw new Error('UnsupportedAttachment')
        entries.push({
          ...attachmentMetadata.parse({ id: crypto.randomUUID(), scheduleId, name: file.name, mime, updatedAt: Date.now() }),
          blob: file.slice(0, file.size, mime),
        })
      }
      await changeData(async () => {
        if (!await db.schedule.get(scheduleId)) throw new Error('MissingSchedule')
        await db.attachments.bulkAdd(entries)
      })
      form.reset()
      return `파일 ${entries.length}개를 저장했어요.`
    }, '20MB 이하의 PDF, JPG, PNG, WebP 또는 GIF 파일을 확인해 주세요.')
  }

  return <section className={styles.stack} aria-label="바우처 첨부파일">
    <form className={styles.stack} onSubmit={attach}>
      <label className={styles.field}>PDF 또는 이미지
        <input type="file" name="files" accept={attachmentAccept} multiple required aria-label="PDF 또는 이미지" />
      </label>
      <div className={styles.row}><button className={styles.secondary} disabled={action.busy}>파일 첨부</button></div>
    </form>
    <Feedback state={action} />
    {files && files.length > 0 && <ul className={styles.list}>
      {files.map((file) => <li key={file.id} className={styles.stack}>
        <AttachmentRow file={file} preview={preview === file.id} onPreview={() => setPreview(preview === file.id ? undefined : file.id)}
          onRemove={() => void action.run(() => changeData(() => db.attachments.delete(file.id)), '첨부파일을 삭제하지 못했어요.')} />
      </li>)}
    </ul>}
  </section>
}

function AttachmentRow({ file, preview, onPreview, onRemove }: {
  file: Attachment, preview: boolean, onPreview: () => void, onRemove: () => void,
}) {
  const [url, setUrl] = useState('')
  useEffect(() => {
    const url = URL.createObjectURL(file.blob)
    setUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [file.blob])
  const pdf = file.mime === 'application/pdf'

  return <>
    <div className={styles.listRow}>
      <div>
        <strong>{file.name}</strong>
        <p className={styles.muted}>{pdf ? 'PDF' : '이미지'} · {numberFormat.format(Math.ceil(file.blob.size / 1024))} KB</p>
      </div>
    </div>
    <div className={styles.row}>
      {pdf ? <a className={styles.secondary} href={url || undefined} target="_blank" rel="noopener noreferrer">PDF 열기</a>
        : <button className={styles.secondary} type="button" aria-expanded={preview} onClick={onPreview}>{preview ? '사진 닫기' : '사진 보기'}</button>}
      <button className={styles.secondary} type="button" onClick={() => downloadFile(file.blob, file.name)}>파일 저장</button>
      <button className={styles.secondary} type="button" aria-label={`${file.name} 삭제`} onClick={onRemove}>삭제</button>
    </div>
    {!pdf && preview && url && <img className={styles.imagePreview} src={url} alt={file.name} />}
  </>
}
