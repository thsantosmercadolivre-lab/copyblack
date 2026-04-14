import { useRef, useEffect, useState, useCallback } from 'react'
import { AutoSaveStatus } from '@/types'

interface UseAutoSaveOptions<T> {
  data: T
  onSave: (data: T) => Promise<void>
  debounceMs?: number
  enabled?: boolean
}

export function useAutoSave<T>({ data, onSave, debounceMs = 1000, enabled = true }: UseAutoSaveOptions<T>) {
  const [status, setStatus] = useState<AutoSaveStatus>('idle')
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const initialLoadDone = useRef(false)
  const userInteractedRef = useRef(false)
  const onSaveRef = useRef(onSave)

  useEffect(() => { onSaveRef.current = onSave }, [onSave])

  const markInteraction = useCallback(() => {
    userInteractedRef.current = true
  }, [])

  const resetInteraction = useCallback(() => {
    userInteractedRef.current = false
    initialLoadDone.current = false
  }, [])

  const flush = useCallback(async () => {
    if (!userInteractedRef.current || !enabled) return
    if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null }
    setStatus('saving')
    try {
      await onSaveRef.current(data)
      setStatus('saved')
      setTimeout(() => setStatus('idle'), 2000)
    } catch {
      setStatus('idle')
    }
  }, [data, enabled])

  useEffect(() => {
    if (!enabled || !userInteractedRef.current) return
    if (!initialLoadDone.current) { initialLoadDone.current = true; return }

    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(async () => {
      setStatus('saving')
      try {
        await onSaveRef.current(data)
        setStatus('saved')
        setTimeout(() => setStatus('idle'), 2000)
      } catch {
        setStatus('idle')
      }
    }, debounceMs)

    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [data, debounceMs, enabled])

  useEffect(() => {
    const handlePageHide = () => { void flush() }
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') void flush()
    }
    window.addEventListener('pagehide', handlePageHide)
    document.addEventListener('visibilitychange', handleVisibility)
    return () => {
      window.removeEventListener('pagehide', handlePageHide)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [flush])

  return { status, markInteraction, resetInteraction, flush }
}
