'use client'

import { useState, useEffect } from 'react'
import { NewsItem } from '@/types'

const STORAGE_KEY = 'ai-daily-bookmarks'

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set())

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        setBookmarks(new Set(JSON.parse(stored)))
      }
    } catch {}
  }, [])

  const toggleBookmark = (id: string) => {
    setBookmarks((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(next)))
      } catch {}
      return next
    })
  }

  const isBookmarked = (id: string) => bookmarks.has(id)

  return { bookmarks, toggleBookmark, isBookmarked }
}
