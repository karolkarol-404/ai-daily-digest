'use client'

import { Loader2, AlertCircle, Inbox, Sparkles } from 'lucide-react'

export function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="relative mb-4">
        <div className="absolute inset-0 h-12 w-12 animate-ping rounded-full bg-purple-500/20" />
        <Loader2 className="relative h-12 w-12 animate-spin text-purple-400" />
      </div>
      <p className="text-sm font-medium text-slate-400">正在获取最新AI资讯...</p>
      <p className="mt-1 text-xs text-slate-500">首次加载可能需要几秒钟</p>
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10">
        <AlertCircle className="h-8 w-8 text-red-400" />
      </div>
      <p className="text-sm font-medium text-slate-400">{message}</p>
      <button
        onClick={onRetry}
        className="mt-4 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-purple-500/30 transition-all hover:scale-105 hover:shadow-purple-500/50"
      >
        重试
      </button>
    </div>
  )
}

export function EmptyState({ message }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5">
        <Inbox className="h-8 w-8 text-slate-500" />
      </div>
      <p className="text-sm font-medium text-slate-400">{message || '暂无相关内容'}</p>
    </div>
  )
}

export function WelcomeState({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 shadow-2xl shadow-purple-500/30 animate-float">
        <Sparkles className="h-10 w-10 text-white" />
      </div>
      
      <h2 className="mb-2 text-2xl font-bold gradient-text">AI Daily Digest</h2>
      <p className="mb-6 max-w-md text-center text-sm text-slate-400">
        聚合全球AI资讯，提供智能中文解读
      </p>
      
      <button
        onClick={onStart}
        className="rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 px-8 py-3 text-sm font-bold text-white shadow-lg shadow-purple-500/30 transition-all hover:scale-105 hover:shadow-purple-500/50"
      >
        开始探索
      </button>
    </div>
  )
}
