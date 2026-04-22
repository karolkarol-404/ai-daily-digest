'use client'

import { TrendingUp, Zap, Rocket, Copy, Check, Bot, Sparkles } from 'lucide-react'
import { NewsItem, ChannelSummary, SOURCE_CONFIG } from '@/types'
import { generateChannelSummary, generateFullDigest } from '@/lib/chineseSummary'
import { useState } from 'react'
import { useAiDailySummary } from '@/hooks/useAiSummary'

interface DailySummaryProps {
  items: NewsItem[]
}

export default function DailySummary({ items }: DailySummaryProps) {
  const trendingTags = getTrendingTags(items)
  const topSources = getTopSources(items)
  const recentCount = getRecentCount(items)
  const channelSummaries = (['hackernews', 'rss', 'github', 'arxiv', 'google', 'reddit', 'producthunt'] as const).map(
    (source) => generateChannelSummary(items, source)
  )
  const [copied, setCopied] = useState(false)
  const { summary: aiSummary, provider, loading } = useAiDailySummary(items)

  const handleCopyDigest = async () => {
    const digest = generateFullDigest(items)
    try {
      await navigator.clipboard.writeText(digest)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {}
  }

  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-3xl glass glow">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 via-transparent to-fuchsia-500/10" />
        <div className="relative p-6">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-purple-500/30">
                <Zap className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">今日AI速览</h2>
                <p className="text-xs text-slate-400">
                  共 {items.length} 条资讯 · 近24h {recentCount} 条更新
                </p>
              </div>
            </div>
            <button
              onClick={handleCopyDigest}
              className="group flex items-center gap-2 rounded-xl bg-white/5 px-4 py-2 text-sm font-medium text-slate-300 ring-1 ring-white/10 transition-all hover:bg-white/10 hover:text-white hover:ring-purple-500/30"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4 transition-transform group-hover:scale-110" />}
              {copied ? '已复制' : '复制日报'}
            </button>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                <TrendingUp className="h-4 w-4 text-violet-400" />
                热门话题
              </div>
              <div className="flex flex-wrap gap-2">
                {trendingTags.map(({ tag, count }) => (
                  <span
                    key={tag}
                    className="rounded-full bg-gradient-to-r from-violet-500/20 to-purple-500/20 px-3 py-1.5 text-xs font-bold text-purple-300 ring-1 ring-purple-500/20 transition-all hover:from-violet-500/30 hover:to-purple-500/30 hover:ring-purple-500/40"
                  >
                    #{tag} ({count})
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                <Rocket className="h-4 w-4 text-fuchsia-400" />
                来源分布
              </div>
              <div className="space-y-2">
                {topSources.map(({ source, count, percentage }) => (
                  <div key={source} className="flex items-center gap-3">
                    <span className="w-20 text-xs font-medium text-slate-400">{source}</span>
                    <div className="h-2 flex-1 rounded-full bg-white/10">
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-violet-500 to-purple-500 transition-all duration-1000"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="w-8 text-right text-xs font-bold text-slate-400">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-violet-500/10 p-5">
            <div className="mb-3 flex items-center gap-2">
              <Bot className="h-5 w-5 text-purple-400" />
              <span className="text-sm font-bold text-purple-300">AI 今日总览</span>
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
                  正在生成今日总览...
                </span>
              ) : (
                aiSummary || '暂无总览'
              )}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {channelSummaries.map((cs) => (
          <ChannelSummaryCard key={cs.source} summary={cs} />
        ))}
      </div>
    </div>
  )
}

function ChannelSummaryCard({ summary }: { summary: ChannelSummary }) {
  const sourceConfig = SOURCE_CONFIG[summary.source]
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="group relative overflow-hidden rounded-2xl glass glow-hover transition-all duration-500 hover:scale-[1.02]">
      <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 via-transparent to-fuchsia-500/5 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      <div className="relative p-5">
        <div className="mb-3 flex items-center justify-between">
          <span className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${sourceConfig.color}`}>
            {sourceConfig.icon} {sourceConfig.label}
          </span>
          <span className="text-xs font-bold text-slate-500">{summary.topItems.length}条</span>
        </div>

        <p className="mb-3 text-sm text-slate-300 whitespace-pre-line leading-relaxed">
          {expanded ? summary.summary : summary.summary.slice(0, 120) + (summary.summary.length > 120 ? '...' : '')}
        </p>

        <button
          onClick={() => setExpanded(!expanded)}
          className="text-xs font-bold text-purple-400 transition-colors hover:text-purple-300"
        >
          {expanded ? '收起' : '展开详情'}
        </button>

        {expanded && summary.topItems.length > 0 && (
          <div className="mt-4 space-y-2 border-t border-white/10 pt-4">
            {summary.topItems.map((item, idx) => (
              <a
                key={idx}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block truncate text-xs text-slate-400 transition-colors hover:text-purple-300"
              >
                {idx + 1}. {item.chineseTitle || item.title}
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function getTrendingTags(items: NewsItem[]): { tag: string; count: number }[] {
  const tagCount: Record<string, number> = {}
  items.forEach((item) => {
    item.tags.forEach((tag) => {
      tagCount[tag] = (tagCount[tag] || 0) + 1
    })
  })
  return Object.entries(tagCount)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8)
    .map(([tag, count]) => ({ tag, count }))
}

function getTopSources(items: NewsItem[]): { source: string; count: number; percentage: number }[] {
  const sourceCount: Record<string, number> = {}
  items.forEach((item) => {
    sourceCount[item.sourceLabel] = (sourceCount[item.sourceLabel] || 0) + 1
  })
  const total = items.length || 1
  return Object.entries(sourceCount)
    .sort(([, a], [, b]) => b - a)
    .map(([source, count]) => ({ source, count, percentage: Math.round((count / total) * 100) }))
}

function getRecentCount(items: NewsItem[]): number {
  const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000
  return items.filter((item) => new Date(item.publishedAt).getTime() > oneDayAgo).length
}
