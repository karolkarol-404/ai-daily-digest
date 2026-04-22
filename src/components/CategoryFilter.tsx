'use client'

import { NewsCategory, CATEGORY_CONFIG } from '@/types'

interface CategoryFilterProps {
  active: NewsCategory | 'all'
  onChange: (cat: NewsCategory | 'all') => void
  counts: Record<string, number>
}

const CATEGORIES: { key: NewsCategory | 'all'; label: string; icon: string }[] = [
  { key: 'all', label: '全部类型', icon: '📋' },
  { key: 'product', label: CATEGORY_CONFIG.product.label, icon: CATEGORY_CONFIG.product.icon },
  { key: 'research', label: CATEGORY_CONFIG.research.label, icon: CATEGORY_CONFIG.research.icon },
  { key: 'opensource', label: CATEGORY_CONFIG.opensource.label, icon: CATEGORY_CONFIG.opensource.icon },
  { key: 'industry', label: CATEGORY_CONFIG.industry.label, icon: CATEGORY_CONFIG.industry.icon },
]

export default function CategoryFilter({ active, onChange, counts }: CategoryFilterProps) {
  return (
    <div className="flex gap-2 overflow-x-auto">
      {CATEGORIES.map((cat) => (
        <button
          key={cat.key}
          onClick={() => onChange(cat.key)}
          className={`relative flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-all ${
            active === cat.key
              ? 'bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-lg shadow-purple-500/25'
              : 'glass text-slate-400 hover:text-white hover:bg-white/10'
          }`}
        >
          <span className="text-sm">{cat.icon}</span>
          <span>{cat.label}</span>
          {counts[cat.key] ? (
            <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
              active === cat.key ? 'bg-white/20 text-white' : 'bg-white/10 text-slate-500'
            }`}>
              {counts[cat.key]}
            </span>
          ) : null}
        </button>
      ))}
    </div>
  )
}
