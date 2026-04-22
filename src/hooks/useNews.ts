'use client'

import { useState, useEffect, useCallback } from 'react'
import { NewsItem, NewsSource, NewsCategory, RawNewsItem } from '@/types'
import { classifyCategory, estimateReadingTime } from '@/lib/utils'
import { translateTitle } from '@/lib/chineseSummary'
import { getDisplaySummary } from '@/lib/summaryFallback'

export function useNews() {
  const [items, setItems] = useState<NewsItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeSource, setActiveSource] = useState<NewsSource | 'all'>('all')
  const [activeCategory, setActiveCategory] = useState<NewsCategory | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')

  const fetchAllNews = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const sources: NewsSource[] = ['hackernews', 'rss', 'github', 'arxiv', 'google', 'reddit', 'producthunt']
      const results = await Promise.allSettled(
        sources.map((source) =>
          fetch(`/api/${source}`).then((r) => r.json())
        )
      )

      const allItems: NewsItem[] = []
      results.forEach((result) => {
        if (result.status === 'fulfilled' && result.value.items) {
          const enriched = result.value.items.map((item: RawNewsItem) => {
            const category = classifyCategory(item)
            const chineseTitle = translateTitle(item.title)
            const summary = getDisplaySummary({
              ...item,
              category,
              chineseTitle,
            })

            return {
              ...item,
              summary,
              category,
              chineseTitle,
              readingTimeMinutes: estimateReadingTime(summary || item.title),
            }
          })
          allItems.push(...enriched)
        }
      })

      allItems.sort(
        (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      )

      setItems(allItems)
    } catch (err) {
      setError('Failed to fetch news')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAllNews()
  }, [fetchAllNews])

  const filteredItems = items.filter((item) => {
    const matchesSource = activeSource === 'all' || item.source === activeSource
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory
    const matchesSearch =
      !searchQuery ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.chineseTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesSource && matchesCategory && matchesSearch
  })

  return {
    items: filteredItems,
    allItems: items,
    loading,
    error,
    activeSource,
    setActiveSource,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    refetch: fetchAllNews,
  }
}
