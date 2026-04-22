'use client'

import { NewsSource, SOURCE_CONFIG } from '@/types'

interface SourceTabsProps {
  active: NewsSource | 'all'
  onChange: (source: NewsSource | 'all') => void
  counts: Record<string, number>
}

const TABS: { key: NewsSource | 'all'; label: string; icon: string }[] = [
  { key: 'all', label: '全部', icon: '🌐' },
  { key: 'hackernews', label: 'HN', icon: SOURCE_CONFIG.hackernews.icon },
  { key: 'rss', label: '新闻', icon: SOURCE_CONFIG.rss.icon },
  { key: 'github', label: 'GitHub', icon: SOURCE_CONFIG.github.icon },
  { key: 'arxiv', label: 'ArXiv', icon: SOURCE_CONFIG.arxiv.icon },
  { key: 'google', label: 'Google', icon: SOURCE_CONFIG.google.icon },
  { key: 'reddit', label: 'Reddit', icon: SOURCE_CONFIG.reddit.icon },
  { key: 'producthunt', label: 'PH', icon: SOURCE_CONFIG.producthunt.icon },
]

export default function SourceTabs({ active, onChange, counts }: SourceTabsProps) {
  return (
    <div className="flex gap-1.5 overflow-x-auto rounded-2xl glass p-1.5">
      {TABS.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onChange(tab.key)}
          className={`relative flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-all ${
            active === tab.key
              ? 'bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-lg shadow-purple-500/25'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <span className="text-base">{tab.icon}</span>
          <span className="hidden sm:inline">{tab.label}</span>
          {counts[tab.key] ? (
            <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
              active === tab.key
                ? 'bg-white/20 text-white'
                : 'bg-white/10 text-slate-400'
            }`}>
              {counts[tab.key]}
            </span>
          ) : null}
        </button>
      ))}
    </div>
  )
}
