import { useLiveQuery } from 'dexie-react-hooks'
import type { FormEvent } from 'react'
import { changeData, db } from './db'
import { Feedback, useAction } from './forms'
import { checklistGroups, checklistSchema } from './models'
import styles from './Forms.module.css'

export function Checklist() {
  const items = useLiveQuery(() => db.checklist.toArray())
  const action = useAction()
  const checked = items?.filter((item) => item.checked).length ?? 0

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    void action.run(async () => {
      const item = checklistSchema.parse({
        id: crypto.randomUUID(), group: fields.get('group'), text: fields.get('text'),
        checked: false, updatedAt: Date.now(),
      })
      await changeData(() => db.checklist.add(item))
      form.reset()
    }, '준비물 이름과 분류를 확인해 주세요.')
  }

  return <section className={styles.stack}>
    <div className={styles.between}>
      <h2 className={styles.title}>준비물</h2>
      <span className={styles.muted}>{items ? `${checked}/${items.length} 완료` : '불러오는 중'}</span>
    </div>
    <form className={styles.card} onSubmit={add}>
      <div className={styles.grid}>
        <label className={styles.field}>분류<select name="group">{checklistGroups.map((group) => <option key={group}>{group}</option>)}</select></label>
        <label className={styles.field}>새 준비물<input name="text" required maxLength={160} /></label>
      </div>
      <div className={styles.row}><button className={styles.button} disabled={action.busy}>준비물 추가</button></div>
    </form>
    <Feedback state={action} />
    {items && checklistGroups.map((group) => {
      const groupItems = items.filter((item) => item.group === group)
      if (!groupItems.length) return null
      return <section key={group} className={styles.card}>
        <h3 className={styles.subtitle}>{group}</h3>
        {!groupItems.length ? <p className={styles.muted}>등록된 준비물이 없어요.</p> : <ul className={styles.list}>
          {groupItems.map((item) => <li key={item.id} className={styles.listRow}>
            <label className={styles.check}>
              <input type="checkbox" checked={item.checked} disabled={action.busy}
                onChange={(event) => {
                  const checked = event.currentTarget.checked
                  void action.run(() => changeData(async () => { await db.checklist.update(item.id, { checked, updatedAt: Date.now() }) }))
                }} />
              <span className={item.checked ? styles.checked : undefined}>{item.text}</span>
            </label>
            <button className={styles.secondary} type="button" aria-label={`${item.text} 삭제`} disabled={action.busy}
              onClick={() => void action.run(() => changeData(() => db.checklist.delete(item.id)))}>삭제</button>
          </li>)}
        </ul>}
      </section>
    })}
  </section>
}
