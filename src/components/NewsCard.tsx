'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Bookmark, ExternalLink, Star, Clock, Share2, Sparkles } from 'lucide-react'
import { NewsItem, SOURCE_CONFIG, CATEGORY_CONFIG } from '@/types'
import { formatDate, isNewItem } from '@/lib/utils'

interface NewsCardProps {
  item: NewsItem
  isBookmarked: boolean
  onToggleBookmark: (id: string) => void
  onOpenDetail: (item: NewsItem) => void
  index?: number
}

export default function NewsCard({ item, isBookmarked, onToggleBookmark, onOpenDetail, index = 0 }: NewsCardProps) {
  const sourceConfig = SOURCE_CONFIG[item.source]
  const categoryConfig = CATEGORY_CONFIG[item.category]
  const fresh = isNewItem(item.publishedAt)
  const [imageError, setImageError] = useState(false)
  const hasImage = item.imageUrl && !imageError
  const isGitHub = item.source === 'github'

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (navigator.share) {
      try {
        await navigator.share({
          title: item.chineseTitle || item.title,
          text: item.summary,
          url: item.url,
        })
      } catch {}
    } else {
      try {
        await navigator.clipboard.writeText(item.url)
      } catch {}
    }
  }

  return (
    <article
      onClick={() => onOpenDetail(item)}
      className="group relative cursor-pointer overflow-hidden rounded-2xl glass glow-hover transition-all duration-500 hover:scale-[1.02] hover:border-purple-500/30"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 via-transparent to-fuchsia-500/5 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

      {fresh && (
        <div className="absolute right-3 top-3 z-10 flex items-center gap-1 rounded-full bg-gradient-to-r from-red-500 to-rose-500 px-2.5 py-1 text-[10px] font-bold text-white shadow-lg shadow-red-500/30 animate-pulse">
          <Sparkles className="h-3 w-3" />
          NEW
        </div>
      )}

      {hasImage && (
        <div className="relative h-48 w-full overflow-hidden">
          <Image
            src={item.imageUrl!}
            alt={item.title}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-110"
            onError={() => setImageError(true)}
            unoptimized
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/50 to-transparent" />
          <div className="absolute bottom-3 left-3 right-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${sourceConfig.color}`}>
                {sourceConfig.icon} {sourceConfig.label}
              </span>
              <span className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${categoryConfig.color}`}>
                {categoryConfig.icon} {categoryConfig.label}
              </span>
              {isGitHub && item.score && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-black/50 px-2 py-1 text-[10px] font-bold text-amber-300">
                  <Star className="h-3 w-3 fill-amber-300" /> {item.score.toLocaleString()}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="relative p-5">
        {!hasImage && (
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${sourceConfig.color}`}>
              {sourceConfig.icon} {sourceConfig.label}
            </span>
            <span className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${categoryConfig.color}`}>
              {categoryConfig.icon} {categoryConfig.label}
            </span>
            {isGitHub && item.score && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/20 px-2 py-1 text-[10px] font-bold text-amber-300 ring-1 ring-amber-500/30">
                <Star className="h-3 w-3 fill-amber-300" /> {item.score.toLocaleString()}
              </span>
            )}
            {!isGitHub && item.score && (
              <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                <Star className="h-3 w-3 text-amber-400" /> {item.score.toLocaleString()}
              </span>
            )}
          </div>
        )}

        <h3 className="mb-2 text-base font-bold text-white transition-colors group-hover:text-purple-300 line-clamp-2">
          {item.chineseTitle !== `[EN] ${item.title}` ? item.chineseTitle : item.title}
        </h3>

        {item.chineseTitle !== item.title && item.chineseTitle !== `[EN] ${item.title}` && (
          <p className="mb-2 text-xs text-slate-500 line-clamp-1">{item.title}</p>
        )}

        <p className="mb-4 text-sm text-slate-400 line-clamp-2 leading-relaxed">{item.summary}</p>

        <div className="mb-3 flex flex-wrap gap-1.5">
          {item.tags.slice(0, 4).map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-white/5 px-2 py-1 text-[11px] font-medium text-slate-400 ring-1 ring-white/10 transition-colors hover:bg-purple-500/20 hover:text-purple-300 hover:ring-purple-500/30"
            >
              #{tag}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-[11px] text-slate-500">
            {item.author && <span className="truncate max-w-[100px]">{item.author}</span>}
            <span>{formatDate(item.publishedAt)}</span>
            <span className="flex items-center gap-0.5">
              <Clock className="h-3 w-3" /> {item.readingTimeMinutes}min
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={(e) => {
                e.stopPropagation()
                onToggleBookmark(item.id)
              }}
              className={`rounded-lg p-2 transition-all hover:scale-110 ${
                isBookmarked
                  ? 'bg-purple-500/20 text-purple-400'
                  : 'text-slate-500 hover:bg-white/10 hover:text-white'
              }`}
              title={isBookmarked ? '取消收藏' : '收藏'}
            >
              <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>

            <button
              onClick={handleShare}
              className="rounded-lg p-2 text-slate-500 transition-all hover:scale-110 hover:bg-white/10 hover:text-white"
              title="分享"
            >
              <Share2 className="h-4 w-4" />
            </button>

            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="rounded-lg p-2 text-slate-500 transition-all hover:scale-110 hover:bg-white/10 hover:text-white"
              title="新窗口打开原文"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </article>
  )
}
