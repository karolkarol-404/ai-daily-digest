'use client'

import { useState, useMemo, useCallback, useEffect } from 'react'
import Navbar from '@/components/Navbar'
import SearchBar from '@/components/SearchBar'
import SourceTabs from '@/components/SourceTabs'
import CategoryFilter from '@/components/CategoryFilter'
import NewsCard from '@/components/NewsCard'
import DailySummary from '@/components/DailySummary'
import NewsDetailModal from '@/components/NewsDetailModal'
import ParticleBackground from '@/components/ParticleBackground'
import { LoadingState, ErrorState, EmptyState } from '@/components/States'
import { useNews } from '@/hooks/useNews'
import { useBookmarks } from '@/hooks/useBookmarks'
import { useDarkMode } from '@/hooks/useDarkMode'
import { useAutoRefresh } from '@/hooks/useAutoRefresh'
import { NewsItem } from '@/types'

export default function Home() {
  const {
    items,
    allItems,
    loading,
    error,
    activeSource,
    setActiveSource,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    refetch,
  } = useNews()

  const { bookmarks, toggleBookmark, isBookmarked } = useBookmarks()
  const { dark, toggle: toggleDark } = useDarkMode()
  const [showBookmarks, setShowBookmarks] = useState(false)
  const [selectedItem, setSelectedItem] = useState<NewsItem | null>(null)
  const [autoRefreshOn, setAutoRefreshOn] = useState(false)

  const {
    newCount,
    startAutoRefresh,
    stopAutoRefresh,
    markNewItems,
    clearNewCount,
  } = useAutoRefresh(5 * 60 * 1000, refetch)

  useEffect(() => {
    if (autoRefreshOn) {
      startAutoRefresh()
    } else {
      stopAutoRefresh()
    }
    return () => stopAutoRefresh()
  }, [autoRefreshOn, startAutoRefresh, stopAutoRefresh])

  useEffect(() => {
    if (allItems.length > 0) {
      markNewItems(allItems.length)
    }
  }, [allItems.length, markNewItems])

  const handleRefetch = useCallback(async () => {
    await refetch()
  }, [refetch])

  const sourceCounts = useMemo(() => {
    const counts: Record<string, number> = { all: allItems.length }
    allItems.forEach((item) => {
      counts[item.source] = (counts[item.source] || 0) + 1
    })
    return counts
  }, [allItems])

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: allItems.length }
    allItems.forEach((item) => {
      counts[item.category] = (counts[item.category] || 0) + 1
    })
    return counts
  }, [allItems])

  const displayItems = showBookmarks
    ? items.filter((item) => isBookmarked(item.id))
    : items

  const bookmarkCount = useMemo(
    () => allItems.filter((item) => isBookmarked(item.id)).length,
    [allItems, bookmarks]
  )

  return (
    <div className="relative min-h-screen">
      <ParticleBackground />
      
      <div className="relative z-10">
        <Navbar
          onRefresh={handleRefetch}
          loading={loading}
          bookmarkCount={bookmarkCount}
          showBookmarks={showBookmarks}
          onToggleBookmarks={() => setShowBookmarks(!showBookmarks)}
          dark={dark}
          onToggleDark={toggleDark}
          autoRefreshOn={autoRefreshOn}
          onToggleAutoRefresh={() => setAutoRefreshOn(!autoRefreshOn)}
          newCount={newCount}
          onClearNewCount={clearNewCount}
        />

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {error ? (
            <ErrorState message={error} onRetry={handleRefetch} />
          ) : loading ? (
            <LoadingState />
          ) : (
            <div className="space-y-8">
              {!showBookmarks && <DailySummary items={allItems} />}

              <div className="space-y-4">
                <SearchBar value={searchQuery} onChange={setSearchQuery} />

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <SourceTabs
                    active={activeSource}
                    onChange={(source) => {
                      setActiveSource(source)
                      setShowBookmarks(false)
                    }}
                    counts={sourceCounts}
                  />
                </div>

                <CategoryFilter
                  active={activeCategory}
                  onChange={setActiveCategory}
                  counts={categoryCounts}
                />
              </div>

              {showBookmarks && (
                <div className="rounded-2xl glass px-5 py-3 text-sm font-medium text-purple-300">
                  收藏夹 · {displayItems.length} 条收藏
                </div>
              )}

              {displayItems.length === 0 ? (
                <EmptyState
                  message={
                    showBookmarks
                      ? '暂无收藏内容，点击文章右侧书签图标添加收藏'
                      : searchQuery
                      ? `未找到与 "${searchQuery}" 相关的内容`
                      : '暂无资讯'
                  }
                />
              ) : (
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {displayItems.map((item, index) => (
                    <NewsCard
                      key={item.id}
                      item={item}
                      isBookmarked={isBookmarked(item.id)}
                      onToggleBookmark={toggleBookmark}
                      onOpenDetail={setSelectedItem}
                      index={index}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </main>

        <footer className="border-t border-white/5 py-8 text-center text-xs text-slate-600">
          <div className="mb-2 flex items-center justify-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>AI Daily Digest 实时运行中</span>
          </div>
          <p>聚合 Hacker News / GitHub / ArXiv / Google / Reddit / Product Hunt · 每日AI资讯一站通</p>
        </footer>

        <NewsDetailModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          isBookmarked={selectedItem ? isBookmarked(selectedItem.id) : false}
          onToggleBookmark={toggleBookmark}
        />
      </div>
    </div>
  )
}
