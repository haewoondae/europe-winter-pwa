import type { FormEvent } from 'react'
import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { importExpenseCsv, importJson, makeBackup, makeExpenseCsv, markBackup, type BackupMode } from './backup'
import { changeData, db } from './db'
import { buildEmergencyHtml } from './emergency'
import { downloadFile } from './files'
import { Feedback, useAction } from './forms'
import { localDate } from './models'
import { tripDays } from './trip'
import styles from './Forms.module.css'

export type StorageProtection = 'checking' | 'protected' | 'unprotected' | 'unavailable'

const storageLabels: Record<StorageProtection, string> = {
  checking: '확인 중', protected: '보호됨', unprotected: '보호 권한 미부여', unavailable: '브라우저에서 확인할 수 없음',
}

export async function askStorageProtection(): Promise<StorageProtection> {
  try {
    if (!navigator.storage?.persist || !navigator.storage?.persisted) return 'unavailable'
    return await navigator.storage.persisted() || await navigator.storage.persist() ? 'protected' : 'unprotected'
  } catch {
    return 'unavailable'
  }
}

export function useBackupState() {
  return useLiveQuery(() => db.transaction('r', db.settings, async () => {
    const entries = await db.settings.toArray()
    const values = Object.fromEntries(entries.map(({ key, value }) => [key, value]))
    return { defaultRate: values.defaultRate, lastBackupAt: values.lastBackupAt,
      changed: (values.revision ?? 0) > (values.backupRevision ?? 0) }
  }))
}

export function Settings({ storage, requestStorage }: { storage: StorageProtection, requestStorage: () => void }) {
  const settings = useBackupState()
  const rateAction = useAction()
  const exportAction = useAction()
  const importAction = useAction()
  const [share, setShare] = useState<Awaited<ReturnType<typeof makeBackup>>>()
  const [mode, setMode] = useState<BackupMode>('merge')

  function saveRate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = String(new FormData(event.currentTarget).get('rate') ?? '').trim()
    void rateAction.run(async () => {
      const rate = Number(value)
      if (value && (!Number.isFinite(rate) || rate <= 0 || rate > 1e6)) throw new Error('InvalidRate')
      await changeData(async () => {
        if (value) await db.settings.put({ key: 'defaultRate', value: rate })
        else await db.settings.delete('defaultRate')
      })
      return value ? '기본 환율을 저장했어요.' : '기본 환율을 해제했어요.'
    })
  }

  function restore(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const file = new FormData(form).get('backup')
    void importAction.run(async () => {
      if (!(file instanceof File) || !file.size) throw new Error('EmptyBackup')
      const text = await file.text()
      const csv = /\.csv$/i.test(file.name)
      if (csv && mode === 'replace') throw new Error('CsvMergeOnly')
      const message = csv ? await importExpenseCsv(text) : await importJson(text, mode)
      form.reset()
      setMode('merge')
      setShare(undefined)
      return message
    }, '파일 형식, 스키마 버전 또는 예약 항목을 확인해 주세요. 예약 전용 JSON과 CSV는 병합으로 가져오세요.')
  }

  return <section className={styles.stack}>
    <h2 className={styles.title}>설정</h2>
    <section className={styles.card}>
      <h3 className={styles.subtitle}>저장소 보호</h3>
      <p className={styles.muted}>{storageLabels[storage]}</p>
      {storage === 'unprotected' && <div className={styles.row}><button type="button" className={styles.secondary}
        onClick={requestStorage}>저장소 보호 다시 요청</button></div>}
      <p className={styles.muted}>iPhone의 Safari 탭과 홈 화면 앱은 저장소가 분리될 수 있어요. 설치 후에는 홈 화면 아이콘에서 입력하고, 기기를 바꿀 때는 JSON으로 백업하세요.</p>
    </section>
    {settings && <form className={styles.card} onSubmit={saveRate} key={settings.defaultRate ?? 'no-rate'}>
      <h3 className={styles.subtitle}>기본 환율</h3>
      <label className={styles.field}>1 EUR당 원화<input name="rate" type="number" step="any"
        min="0.01" max="1000000" defaultValue={settings.defaultRate} /></label>
      <div className={styles.row}><button className={styles.button} disabled={rateAction.busy}>기본 환율 저장</button></div>
      <Feedback state={rateAction} />
    </form>}
    <section className={styles.card}>
      <h3 className={styles.subtitle}>내보내기</h3>
      <p className={styles.muted}>JSON에는 예약 코드와 첨부파일이 포함돼요. 비상용 HTML에는 일정, 예약 코드, 연락처가 포함돼요.</p>
      <p className={styles.muted}>{settings?.lastBackupAt
        ? `마지막 백업 ${new Date(settings.lastBackupAt).toLocaleString('ko-KR')}`
        : '마지막 백업 기록이 없어요.'}</p>
      <div className={styles.row}>
        <button type="button" className={styles.button} disabled={exportAction.busy} onClick={() => void exportAction.run(async () => {
          const backup = await makeBackup()
          downloadFile(backup.file, backup.file.name)
          setShare(navigator.canShare?.({ files: [backup.file] }) ? backup : undefined)
          await markBackup(backup.revision)
          return 'JSON 백업을 내보냈어요.'
        }, 'JSON 백업을 만들지 못했어요.')}>JSON 백업 저장</button>
        {share && <button type="button" className={styles.secondary} disabled={exportAction.busy} onClick={() => void exportAction.run(async () => {
          try {
            await navigator.share({ files: [share.file] })
            return 'JSON 백업을 공유했어요.'
          } catch (error) {
            if (!(error instanceof DOMException && error.name === 'AbortError')) throw error
          }
        }, '이 기기에서 JSON 파일을 공유하지 못했어요.')}>저장한 JSON 공유</button>}
        <button type="button" className={styles.secondary} disabled={exportAction.busy} onClick={() => void exportAction.run(async () => {
          downloadFile(await makeExpenseCsv(), `europe-winter-ledger-${localDate()}.csv`)
        }, 'CSV를 내보내지 못했어요.')}>가계부 CSV 저장</button>
        <button type="button" className={styles.secondary} disabled={exportAction.busy} onClick={() => void exportAction.run(async () => {
          const html = buildEmergencyHtml(await db.schedule.toArray(), tripDays)
          downloadFile(new Blob([html], { type: 'text/html;charset=utf-8' }), 'europe-winter-emergency.html')
        }, '비상용 HTML을 만들지 못했어요.')}>비상용 HTML 저장</button>
      </div>
      <Feedback state={exportAction} />
    </section>
    <form className={styles.card} onSubmit={restore}>
      <h3 className={styles.subtitle}>가져오기</h3>
      <label className={styles.field}>백업 또는 가계부 파일
        <input name="backup" type="file" accept=".json,.csv,application/json,text/csv" required />
      </label>
      <label className={styles.field}>가져오기 방식<select value={mode} onChange={(event) => setMode(event.currentTarget.value as BackupMode)}>
        <option value="merge">병합</option><option value="replace">덮어쓰기 (전체 JSON)</option>
      </select></label>
      <p className={styles.muted}>{mode === 'merge'
        ? '같은 항목은 백업 쪽이 더 최근일 때 갱신해요. 예약 전용 JSON과 CSV도 병합으로 가져올 수 있어요.'
        : '전체 JSON에 담긴 일정, 지출, 준비물, 첨부파일과 기본 환율로 현재 데이터를 교체해요.'}</p>
      <div className={styles.row}><button className={styles.button} disabled={importAction.busy}>파일 가져오기</button></div>
      <Feedback state={importAction} />
    </form>
  </section>
}
