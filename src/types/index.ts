export type NewsSource = 'hackernews' | 'rss' | 'github' | 'arxiv' | 'google' | 'reddit' | 'producthunt'

export type NewsCategory = 'product' | 'research' | 'opensource' | 'industry'

export const CATEGORY_CONFIG: Record<NewsCategory, { label: string; icon: string; color: string }> = {
  product: { label: '产品发布', icon: '🚀', color: 'bg-amber-100 text-amber-700' },
  research: { label: '研究论文', icon: '🔬', color: 'bg-emerald-100 text-emerald-700' },
  opensource: { label: '开源项目', icon: '📦', color: 'bg-violet-100 text-violet-700' },
  industry: { label: '行业动态', icon: '📊', color: 'bg-sky-100 text-sky-700' },
}

export interface NewsItem {
  id: string
  title: string
  summary: string
  url: string
  source: NewsSource
  sourceLabel: string
  publishedAt: string
  author?: string
  tags: string[]
  imageUrl?: string
  score?: number
  isBookmarked?: boolean
  category: NewsCategory
  chineseTitle: string
  readingTimeMinutes: number
}

export type RawNewsItem = Omit<NewsItem, 'category' | 'chineseTitle' | 'readingTimeMinutes'>

export interface DailySummary {
  date: string
  headlines: string[]
  trendingTopics: string[]
  topProducts: string[]
}

export interface ChannelSummary {
  source: NewsSource
  sourceLabel: string
  icon: string
  summary: string
  topItems: { title: string; chineseTitle: string; url: string }[]
  trendingTags: string[]
}

export type FilterState = {
  source: NewsSource | 'all'
  searchQuery: string
  dateRange: 'today' | 'week' | 'month'
  category: NewsCategory | 'all'
}

export const SOURCE_CONFIG: Record<NewsSource, { label: string; color: string; icon: string }> = {
  hackernews: { label: 'Hacker News', color: 'bg-orange-100 text-orange-700', icon: '🔥' },
  rss: { label: 'AI News', color: 'bg-blue-100 text-blue-700', icon: '📰' },
  github: { label: 'GitHub', color: 'bg-purple-100 text-purple-700', icon: '💻' },
  arxiv: { label: 'ArXiv', color: 'bg-green-100 text-green-700', icon: '📄' },
  google: { label: 'Google', color: 'bg-red-100 text-red-700', icon: '🔍' },
  reddit: { label: 'Reddit', color: 'bg-rose-100 text-rose-700', icon: '🗣️' },
  producthunt: { label: 'Product Hunt', color: 'bg-yellow-100 text-yellow-700', icon: '🎯' },
}
