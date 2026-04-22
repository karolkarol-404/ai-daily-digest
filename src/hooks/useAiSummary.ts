'use client'

import { useEffect, useState } from 'react'
import { NewsItem } from '@/types'
import { buildChineseFallbackSummary, getDisplaySummary } from '@/lib/summaryFallback'

type SummaryState = {
  summary: string
  provider: 'ai' | 'fallback' | null
  loading: boolean
}

function generateLocalSummary(item: NewsItem): string {
  return buildChineseFallbackSummary(item)
}

export function useAiItemSummary(item: NewsItem | null) {
  const [state, setState] = useState<SummaryState>({
    summary: '',
    provider: null,
    loading: false,
  })

  useEffect(() => {
    let cancelled = false

    async function run() {
      if (!item) {
        setState({ summary: '', provider: null, loading: false })
        return
      }

      const localSummary = generateLocalSummary(item)
      setState({ summary: localSummary, provider: 'fallback', loading: true })

      try {
        const response = await fetch('/api/summaries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode: 'item', item }),
        })
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }
        
        const data = await response.json()

        if (!cancelled) {
          if (data.summary && data.summary.length > 10 && data.summary !== item.title) {
            setState({
              summary: data.summary,
              provider: data.provider || 'fallback',
              loading: false,
            })
          } else {
            setState({
              summary: localSummary,
              provider: 'fallback',
              loading: false,
            })
          }
        }
      } catch {
        if (!cancelled) {
          setState({
            summary: localSummary,
            provider: 'fallback',
            loading: false,
          })
        }
      }
    }

    void run()

    return () => {
      cancelled = true
    }
  }, [item])

  return state
}

function generateLocalDailySummary(items: NewsItem[]): string {
  if (items.length === 0) return '暂无资讯'

  const topItems = items.slice(0, 5)
  const lines = topItems.map((item, idx) => {
    const summary = getDisplaySummary(item).slice(0, 80)
    const title = item.chineseTitle !== item.title ? item.chineseTitle : item.title
    return `${idx + 1}. ${title}${summary ? '：' + summary : ''}`
  })

  return `今日 AI 热点（共 ${items.length} 条）：\n\n${lines.join('\n\n')}`
}

export function useAiDailySummary(items: NewsItem[]) {
  const [state, setState] = useState<SummaryState>({
    summary: '',
    provider: null,
    loading: false,
  })

  useEffect(() => {
    let cancelled = false

    async function run() {
      if (items.length === 0) {
        setState({ summary: '', provider: null, loading: false })
        return
      }

      const localSummary = generateLocalDailySummary(items)
      setState({ summary: localSummary, provider: 'fallback', loading: true })

      try {
        const response = await fetch('/api/summaries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode: 'daily', items: items.slice(0, 20) }),
        })
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }
        
        const data = await response.json()

        if (!cancelled) {
          if (data.summary && data.summary.length > 10) {
            setState({
              summary: data.summary,
              provider: data.provider || 'fallback',
              loading: false,
            })
          } else {
            setState({
              summary: localSummary,
              provider: 'fallback',
              loading: false,
            })
          }
        }
      } catch {
        if (!cancelled) {
          setState({
            summary: localSummary,
            provider: 'fallback',
            loading: false,
          })
        }
      }
    }

    void run()

    return () => {
      cancelled = true
    }
  }, [items])

  return state
}
