'use client'

import { Search } from 'lucide-react'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
}

export default function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <div className="relative group">
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/20 via-cyan-500/20 to-blue-500/20 opacity-0 group-focus-within:opacity-100 transition-opacity blur-xl" />
      <div className="relative flex items-center glass rounded-2xl">
        <Search className="absolute left-4 h-5 w-5 text-slate-400 group-focus-within:text-blue-400 transition-colors" />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="搜索AI资讯、产品、论文..."
          className="w-full rounded-2xl border border-white/10 bg-transparent py-3.5 pl-12 pr-4 text-sm text-white placeholder-slate-400 backdrop-blur-xl transition-all focus:border-blue-500/50 focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </div>
    </div>
  )
}
