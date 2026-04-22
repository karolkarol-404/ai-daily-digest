'use client'

import { useState } from 'react'
import { X, ExternalLink, Bookmark, Clock, Copy, Check, Share2, Bot, Sparkles } from 'lucide-react'
import { NewsItem, SOURCE_CONFIG, CATEGORY_CONFIG } from '@/types'
import { formatDate, isNewItem } from '@/lib/utils'
import { useAiItemSummary } from '@/hooks/useAiSummary'
import { getDisplaySummary } from '@/lib/summaryFallback'

interface NewsDetailModalProps {
  item: NewsItem | null
  onClose: () => void
  isBookmarked: boolean
  onToggleBookmark: (id: string) => void
}

export default function NewsDetailModal({
  item,
  onClose,
  isBookmarked,
  onToggleBookmark,
}: NewsDetailModalProps) {
  const [copied, setCopied] = useState(false)
  const { summary: aiSummary, provider, loading } = useAiItemSummary(item)

  if (!item) return null

  const displaySummary = getDisplaySummary(item)

  const sourceConfig = SOURCE_CONFIG[item.source]
  const categoryConfig = CATEGORY_CONFIG[item.category]

  const handleCopy = async () => {
    const text = `【${item.chineseTitle}】\n原文：${item.title}\n来源：${item.sourceLabel}\n链接：${item.url}\n摘要：${displaySummary}`
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {}
  }

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: item.chineseTitle || item.title,
          text: item.summary,
          url: item.url,
        })
      } catch {}
    } else {
      handleCopy()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl glass-strong shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${sourceConfig.color}`}>
              {sourceConfig.icon} {sourceConfig.label}
            </span>
            <span className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${categoryConfig.color}`}>
              {categoryConfig.icon} {categoryConfig.label}
            </span>
            {isNewItem(item.publishedAt) && (
              <span className="rounded-full bg-gradient-to-r from-red-500 to-rose-500 px-2.5 py-1 text-[10px] font-bold text-white animate-pulse">
                NEW
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition-all hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <h2 className="text-xl font-bold text-white leading-relaxed">
              {item.chineseTitle !== `[EN] ${item.title}` ? item.chineseTitle : item.title}
            </h2>
            {item.chineseTitle !== item.title && item.chineseTitle !== `[EN] ${item.title}` && (
              <p className="mt-2 text-sm text-slate-500">{item.title}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
            {item.author && (
              <span className="flex items-center gap-1">
                作者：{item.author}
              </span>
            )}
            <span>{formatDate(item.publishedAt)}</span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              约{item.readingTimeMinutes}分钟阅读
            </span>
            {item.score && (
              <span>热度：{item.score.toLocaleString()}</span>
            )}
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <p className="text-sm font-bold text-slate-300 mb-2">内容摘要</p>
              <p className="text-sm text-slate-400 leading-relaxed">
              {displaySummary}
              </p>
            </div>

          <div className="rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-violet-500/10 p-5">
            <div className="mb-3 flex items-center gap-2">
              <Bot className="h-5 w-5 text-purple-400" />
              <span className="text-sm font-bold text-purple-300">AI 中文解读</span>
              {provider && (
                <span className="rounded-full bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold text-purple-300">
                  {provider === 'ai' ? '模型生成' : '规则摘要'}
                </span>
              )}
            </div>
            <p className="whitespace-pre-line text-sm leading-7 text-slate-300">
              {loading ? (
                <span className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 animate-pulse text-purple-400" />
                  正在生成中文解读...
                </span>
              ) : (
                aiSummary || '暂无解读'
              )}
            </p>
          </div>

          {item.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {item.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-400 ring-1 ring-white/10"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2 border-t border-white/10 pt-5">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-purple-500/30 transition-all hover:scale-[1.02] hover:shadow-purple-500/50"
            >
              <ExternalLink className="h-4 w-4" />
              阅读原文
            </a>

            <button
              onClick={() => onToggleBookmark(item.id)}
              className={`flex items-center justify-center rounded-xl px-4 py-3 transition-all hover:scale-105 ${
                isBookmarked
                  ? 'bg-purple-500/20 text-purple-400'
                  : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
              }`}
              title={isBookmarked ? '取消收藏' : '收藏'}
            >
              <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>

            <button
              onClick={handleCopy}
              className="flex items-center justify-center rounded-xl bg-white/5 px-4 py-3 text-slate-400 transition-all hover:scale-105 hover:bg-white/10 hover:text-white"
              title="复制"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
            </button>

            <button
              onClick={handleNativeShare}
              className="flex items-center justify-center rounded-xl bg-white/5 px-4 py-3 text-slate-400 transition-all hover:scale-105 hover:bg-white/10 hover:text-white"
              title="分享"
            >
              <Share2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
