'use client'

import { useState, useEffect } from 'react'

const STORAGE_KEY = 'ai-daily-dark-mode'

export function useDarkMode() {
  const [dark, setDark] = useState(true)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored !== null) {
        setDark(stored === 'true')
      } else {
        // Default to dark mode
        setDark(true)
      }
    } catch {}
  }, [])

  useEffect(() => {
    if (!mounted) return
    
    const root = document.documentElement
    if (dark) {
      root.classList.remove('light')
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
      root.classList.add('light')
    }
    
    try {
      localStorage.setItem(STORAGE_KEY, String(dark))
    } catch {}
  }, [dark, mounted])

  const toggle = () => setDark((prev) => !prev)

  return { dark, toggle, mounted }
}
