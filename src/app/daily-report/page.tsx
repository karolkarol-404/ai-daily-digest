'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Copy, Check, Newspaper, Bot, Sparkles } from 'lucide-react'
import { useNews } from '@/hooks/useNews'
import { useAiDailySummary } from '@/hooks/useAiSummary'
import { CATEGORY_CONFIG, NewsCategory } from '@/types'
import { LoadingState, ErrorState, EmptyState } from '@/components/States'
import ParticleBackground from '@/components/ParticleBackground'

const CATEGORY_ORDER: NewsCategory[] = ['product', 'industry', 'opensource', 'research']

export default function DailyReportPage() {
  const { allItems, loading, error, refetch } = useNews()
  const { summary, provider, loading: summaryLoading } = useAiDailySummary(allItems)
  const [copied, setCopied] = useState(false)

  const groupedItems = useMemo(() => {
    return CATEGORY_ORDER.map((category) => ({
      category,
      items: allItems.filter((item) => item.category === category).slice(0, 6),
    }))
  }, [allItems])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summary)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {}
  }

  return (
    <div className="relative min-h-screen">
      <ParticleBackground />
      
      <div className="relative z-10">
        <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-center justify-between gap-3">
            <div>
              <Link href="/" className="mb-3 inline-flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-purple-400">
                <ArrowLeft className="h-4 w-4" />
                返回首页
              </Link>
              <h1 className="text-4xl font-bold gradient-text">今日 AI 早报</h1>
              <p className="mt-2 text-sm text-slate-400">把当天热点整理成适合快速阅读的中文晨报</p>
            </div>

            <button
              onClick={handleCopy}
              disabled={!summary}
              className="group inline-flex items-center gap-2 rounded-xl bg-white/5 px-5 py-3 text-sm font-bold text-slate-300 ring-1 ring-white/10 transition-all hover:bg-white/10 hover:text-white hover:ring-purple-500/30 disabled:opacity-50"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4 transition-transform group-hover:scale-110" />}
              {copied ? '已复制' : '复制早报'}
            </button>
          </div>

          {error ? (
            <ErrorState message={error} onRetry={refetch} />
          ) : loading ? (
            <LoadingState />
          ) : allItems.length === 0 ? (
            <EmptyState message="暂无可生成日报的资讯" />
          ) : (
            <div className="space-y-8">
              <section className="relative overflow-hidden rounded-3xl glass glow">
                <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 via-transparent to-fuchsia-500/10" />
                <div className="relative p-6">
                  <div className="mb-4 flex items-center gap-2 text-purple-300">
                    <Bot className="h-5 w-5" />
                    <h2 className="text-lg font-bold">AI 生成总览</h2>
                    {provider && (
                      <span className="rounded-full bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold">
                        {provider === 'ai' ? '模型生成' : '规则摘要'}
                      </span>
                    )}
                  </div>
                  <div className="whitespace-pre-line text-sm leading-7 text-slate-300">
                    {summaryLoading ? (
                      <span className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4 animate-pulse text-purple-400" />
                        正在生成日报...
                      </span>
                    ) : (
                      summary || '暂无日报内容'
                    )}
                  </div>
                </div>
              </section>

              <section className="grid gap-5 md:grid-cols-2">
                {groupedItems.map(({ category, items }) => {
                  const config = CATEGORY_CONFIG[category]

                  return (
                    <div key={category} className="relative overflow-hidden rounded-3xl glass glow-hover transition-all duration-500 hover:scale-[1.01]">
                      <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 via-transparent to-fuchsia-500/5 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                      <div className="relative p-6">
                        <div className="mb-4 flex items-center gap-2">
                          <span className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider ${config.color}`}>
                            {config.icon} {config.label}
                          </span>
                        </div>

                        {items.length === 0 ? (
                          <p className="text-sm text-slate-500">今天该栏目暂无热点</p>
                        ) : (
                          <div className="space-y-3">
                            {items.map((item, index) => (
                              <a
                                key={item.id}
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block rounded-xl border border-white/5 p-4 transition-all hover:border-purple-500/30 hover:bg-white/5"
                              >
                                <div className="mb-1 flex items-center gap-2 text-xs text-slate-500">
                                  <span className="font-bold text-purple-400">{index + 1}.</span>
                                  <span>{item.sourceLabel}</span>
                                </div>
                                <div className="text-sm font-bold text-white break-words">{item.chineseTitle !== item.title ? item.chineseTitle : item.title}</div>
                                {item.chineseTitle !== item.title && (
                                  <div className="mt-1 text-xs text-slate-500">{item.title}</div>
                                )}
                                <div className="mt-1 line-clamp-2 text-xs text-slate-400">{item.summary}</div>
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </section>

              <section className="relative overflow-hidden rounded-3xl glass glow">
                <div className="relative p-6">
                  <div className="mb-6 flex items-center gap-2 text-white">
                    <Newspaper className="h-5 w-5 text-purple-400" />
                    <h2 className="text-lg font-bold">精选条目</h2>
                  </div>

                  <div className="space-y-3">
                    {allItems.slice(0, 12).map((item) => (
                      <a
                        key={item.id}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-start justify-between gap-4 rounded-xl border border-white/5 p-4 transition-all hover:border-purple-500/30 hover:bg-white/5"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-white">{item.chineseTitle}</div>
                          <div className="mt-1 text-xs text-slate-500">{item.sourceLabel} · {item.tags.slice(0, 3).join(' / ')}</div>
                        </div>
                        <span className="shrink-0 text-xs text-slate-600">{item.readingTimeMinutes} min</span>
                      </a>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          )}
        </main>

        <footer className="border-t border-white/5 py-8 text-center text-xs text-slate-600">
          AI Daily Digest · 每日AI资讯一站通
        </footer>
      </div>
    </div>
  )
}
