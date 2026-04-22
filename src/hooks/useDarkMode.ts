'use client'

import { useState, useEffect } from 'react'

const STORAGE_KEY = 'ai-daily-dark-mode'

export function useDarkMode() {
  const [dark, setDark] = useState(false)

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored !== null) {
        setDark(stored === 'true')
      } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        setDark(true)
      }
    } catch {}
  }, [])

  useEffect(() => {
    const root = document.documentElement
    if (dark) {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    try {
      localStorage.setItem(STORAGE_KEY, String(dark))
    } catch {}
  }, [dark])

  const toggle = () => setDark((prev) => !prev)

  return { dark, toggle }
}
