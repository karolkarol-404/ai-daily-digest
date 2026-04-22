'use client'

import { useEffect, useRef, useState, useCallback } from 'react'

export function useAutoRefresh(intervalMs: number, onRefresh: () => Promise<void>) {
  const [newCount, setNewCount] = useState(0)
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const prevCountRef = useRef(0)

  const refresh = useCallback(async () => {
    await onRefresh()
    setLastRefreshed(new Date())
  }, [onRefresh])

  useEffect(() => {
    prevCountRef.current = 0
  }, [])

  const startAutoRefresh = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    timerRef.current = setInterval(async () => {
      await refresh()
    }, intervalMs)
  }, [intervalMs, refresh])

  const stopAutoRefresh = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  const markNewItems = useCallback((currentCount: number) => {
    if (prevCountRef.current > 0 && currentCount > prevCountRef.current) {
      setNewCount(currentCount - prevCountRef.current)
    }
    prevCountRef.current = currentCount
  }, [])

  const clearNewCount = useCallback(() => setNewCount(0), [])

  return {
    newCount,
    lastRefreshed,
    startAutoRefresh,
    stopAutoRefresh,
    markNewItems,
    clearNewCount,
    refresh,
  }
}
