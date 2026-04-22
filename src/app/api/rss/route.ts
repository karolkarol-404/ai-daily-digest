import { NextResponse } from 'next/server'
import { RawNewsItem } from '@/types'
import { extractTags } from '@/lib/utils'

const RSS_FEEDS = [
  { url: 'https://techcrunch.com/category/artificial-intelligence/feed/', label: 'TechCrunch AI' },
  { url: 'https://www.artificialintelligence-news.com/feed/', label: 'AI News' },
  { url: 'https://openai.com/blog/rss.xml', label: 'OpenAI Blog' },
  { url: 'https://www.anthropic.com/feed.xml', label: 'Anthropic' },
  { url: 'https://blogs.nvidia.com/blog/category/ai/feed/', label: 'NVIDIA AI Blog' },
  { url: 'https://deepmind.google/blog/rss.xml', label: 'DeepMind Blog' },
]

interface RSSEntry {
  title?: string
  link?: string
  contentSnippet?: string
  pubDate?: string
  creator?: string
  enclosure?: { url?: string }
  thumbnail?: string
  content?: string
}

function extractImageFromContent(content: string): string | undefined {
  if (!content) return undefined
  
  const imgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/i
  const match = content.match(imgRegex)
  if (match) return match[1]
  
  const ogRegex = /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["'][^>]*>/i
  const ogMatch = content.match(ogRegex)
  if (ogMatch) return ogMatch[1]
  
  return undefined
}

async function fetchRSSFeed(feedUrl: string): Promise<RSSEntry[]> {
  const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feedUrl)}&count=10`
  const res = await fetch(apiUrl, { next: { revalidate: 1800 } })
  if (!res.ok) return []
  const data = await res.json()
  return data.items || []
}

export async function GET() {
  try {
    const allItems: RawNewsItem[] = []

    const results = await Promise.allSettled(
      RSS_FEEDS.map(async (feed) => {
        const entries = await fetchRSSFeed(feed.url)
        return entries.map((entry, idx) => {
          let imageUrl = entry.enclosure?.url || entry.thumbnail
          
          if (!imageUrl && entry.content) {
            imageUrl = extractImageFromContent(entry.content)
          }
          
          return {
            id: `rss-${feed.label}-${idx}`,
            title: entry.title || 'Untitled',
            summary: entry.contentSnippet?.slice(0, 800) || '',
            url: entry.link || '#',
            source: 'rss' as const,
            sourceLabel: feed.label,
            publishedAt: entry.pubDate || new Date().toISOString(),
            author: entry.creator,
            tags: extractTags(entry.title || ''),
            imageUrl,
          }
        })
      })
    )

    for (const result of results) {
      if (result.status === 'fulfilled') {
        allItems.push(...result.value)
      }
    }

    allItems.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())

    return NextResponse.json({ items: allItems.slice(0, 30) })
  } catch (error) {
    return NextResponse.json({ items: [], error: 'Failed to fetch RSS feeds' }, { status: 500 })
  }
}
