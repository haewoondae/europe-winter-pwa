import { useRef, useState } from 'react'
import styles from './Forms.module.css'

export function useAction() {
  const busyRef = useRef(false)
  const [state, setState] = useState({ busy: false, message: '', error: false })
  const run = async (operation: () => Promise<void | string>, failure = '변경 사항을 저장하지 못했어요.') => {
    if (busyRef.current) return
    busyRef.current = true
    setState({ busy: true, message: '', error: false })
    try {
      const message = await operation()
      setState({ busy: false, message: message ?? '', error: false })
    } catch (error) {
      const name = error instanceof Error ? error.name : 'UnknownError'
      console.error(failure, name)
      setState({ busy: false, message: name === 'QuotaExceededError' ? '기기의 저장 공간이 부족해요.' : failure, error: true })
    } finally {
      busyRef.current = false
    }
  }
  return { ...state, run }
}

export function Feedback({ state }: { state: { message: string, error: boolean } }) {
  if (!state.message) return null
  return <p className={state.error ? styles.error : styles.feedback} role={state.error ? 'alert' : 'status'}>{state.message}</p>
}
