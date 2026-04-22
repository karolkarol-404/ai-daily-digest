'use client'

import Link from 'next/link'
import { Sparkles, BookOpen, RefreshCw, Moon, Sun, Timer, TimerOff, Bell, Newspaper } from 'lucide-react'

interface NavbarProps {
  onRefresh: () => void
  loading: boolean
  bookmarkCount: number
  showBookmarks: boolean
  onToggleBookmarks: () => void
  dark: boolean
  onToggleDark: () => void
  autoRefreshOn: boolean
  onToggleAutoRefresh: () => void
  newCount: number
  onClearNewCount: () => void
}

export default function Navbar({
  onRefresh,
  loading,
  bookmarkCount,
  showBookmarks,
  onToggleBookmarks,
  dark,
  onToggleDark,
  autoRefreshOn,
  onToggleAutoRefresh,
  newCount,
  onClearNewCount,
}: NavbarProps) {
  return (
    <nav className="sticky top-0 z-50 glass-strong">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 shadow-lg shadow-purple-500/30">
              <Sparkles className="h-5 w-5 text-white" />
              <div className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-cyan-400 animate-pulse" />
            </div>
            <div>
              <h1 className="text-lg font-bold gradient-text">AI Daily Digest</h1>
              <p className="text-[10px] font-medium tracking-wider text-slate-400 uppercase">每日AI资讯一站通</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Link
              href="/daily-report"
              className="group flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-300 transition-all hover:bg-white/10 hover:text-white"
            >
              <Newspaper className="h-4 w-4 transition-transform group-hover:scale-110" />
              <span className="hidden sm:inline">今日早报</span>
            </Link>

            {newCount > 0 && (
              <button
                onClick={onClearNewCount}
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-red-500/20 to-rose-500/20 px-3 py-1.5 text-xs font-bold text-red-400 ring-1 ring-red-500/30 transition-all hover:from-red-500/30 hover:to-rose-500/30 animate-bounce-in"
              >
                <Bell className="h-3.5 w-3.5" />
                {newCount} 条新资讯
              </button>
            )}

            <button
              onClick={onToggleBookmarks}
              className={`group flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition-all ${
                showBookmarks
                  ? 'bg-gradient-to-r from-violet-500/20 to-purple-500/20 text-purple-300 ring-1 ring-purple-500/30'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <BookOpen className="h-4 w-4 transition-transform group-hover:scale-110" />
              <span className="hidden sm:inline">收藏</span>
              {bookmarkCount > 0 && (
                <span className="rounded-full bg-purple-500/30 px-1.5 py-0.5 text-[10px]">{bookmarkCount}</span>
              )}
            </button>

            <button
              onClick={onToggleAutoRefresh}
              className={`group rounded-xl p-2 transition-all ${
                autoRefreshOn
                  ? 'bg-gradient-to-r from-emerald-500/20 to-green-500/20 text-emerald-400 ring-1 ring-emerald-500/30'
                  : 'text-slate-400 hover:bg-white/10 hover:text-white'
              }`}
              title={autoRefreshOn ? '关闭自动刷新' : '开启自动刷新(5分钟)'}
            >
              {autoRefreshOn ? (
                <Timer className="h-4 w-4 animate-pulse" />
              ) : (
                <TimerOff className="h-4 w-4" />
              )}
            </button>

            <button
              onClick={onToggleDark}
              className="group rounded-xl p-2 text-slate-400 transition-all hover:bg-white/10 hover:text-white"
              title={dark ? '浅色模式' : '深色模式'}
            >
              {dark ? (
                <Sun className="h-4 w-4 transition-transform group-hover:rotate-180" />
              ) : (
                <Moon className="h-4 w-4 transition-transform group-hover:-rotate-12" />
              )}
            </button>

            <button
              onClick={onRefresh}
              disabled={loading}
              className="group flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-300 transition-all hover:bg-white/10 hover:text-white disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : 'transition-transform group-hover:rotate-180'}`} />
              <span className="hidden sm:inline">刷新</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
