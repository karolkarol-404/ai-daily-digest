import { NextResponse } from 'next/server'
import { RawNewsItem } from '@/types'
import { isAIRelated, extractTags } from '@/lib/utils'

interface HNItem {
  id: number
  title: string
  url?: string
  by: string
  time: number
  score: number
  text?: string
}

async function fetchJSON(url: string) {
  const res = await fetch(url, { next: { revalidate: 1800 } })
  if (!res.ok) throw new Error(`Fetch failed: ${url}`)
  return res.json()
}

async function fetchPageSummary(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, { 
      next: { revalidate: 1800 },
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
    })
    if (!res.ok) return null
    
    const html = await res.text()
    
    // Try meta description
    const descMatch = html.match(/<meta[^\u003e]*name=["']description["'][^\u003e]*content=["']([^"']+)["'][^\u003e]*>/i)
    if (descMatch && descMatch[1].length > 50) return descMatch[1].slice(0, 500)
    
    // Try og:description
    const ogDescMatch = html.match(/<meta[^\u003e]*property=["']og:description["'][^\u003e]*content=["']([^"']+)["'][^\u003e]*>/i)
    if (ogDescMatch && ogDescMatch[1].length > 50) return ogDescMatch[1].slice(0, 500)
    
    // Try article content (first paragraph)
    const pMatch = html.match(/<p[^\u003e]*>([^\u003c]{100,500})/i)
    if (pMatch) return pMatch[1].trim().slice(0, 500)
    
    return null
  } catch {
    return null
  }
}

export async function GET() {
  try {
    const topIds: number[] = await fetchJSON('https://hacker-news.firebaseio.com/v0/topstories.json')
    const aiIds = topIds.slice(0, 80)

    const items = await Promise.all(
      aiIds.slice(0, 30).map((id) =>
        fetchJSON(`https://hacker-news.firebaseio.com/v0/item/${id}.json`).catch(() => null)
      )
    )

    const hnItems = items
      .filter((item): item is HNItem => {
        if (!item || !item.title) return false
        return isAIRelated(item.title + ' ' + (item.text || ''))
      })
      .slice(0, 20)

    // Fetch external page summaries for items with URLs
    const enrichedItems = await Promise.all(
      hnItems.map(async (item) => {
        let summary = item.text ? item.text.replace(/<[^>]*>/g, '').slice(0, 800) : ''
        
        // If no text from HN, try to fetch from the external URL
        if (!summary && item.url && !item.url.includes('news.ycombinator.com')) {
          const pageSummary = await fetchPageSummary(item.url)
          if (pageSummary) {
            summary = pageSummary
          }
        }
        
        // If still no summary, use title as fallback
        if (!summary) {
          summary = item.title
        }

        return {
          id: `hn-${item.id}`,
          title: item.title,
          summary,
          url: item.url || `https://news.ycombinator.com/item?id=${item.id}`,
          source: 'hackernews' as const,
          sourceLabel: 'Hacker News',
          publishedAt: new Date(item.time * 1000).toISOString(),
          author: item.by,
          tags: extractTags(item.title),
          score: item.score,
        }
      })
    )

    return NextResponse.json({ items: enrichedItems })
  } catch (error) {
    return NextResponse.json({ items: [], error: 'Failed to fetch Hacker News' }, { status: 500 })
  }
}
