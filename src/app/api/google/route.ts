import { NextResponse } from 'next/server'
import { RawNewsItem } from '@/types'
import { extractTags } from '@/lib/utils'

interface GoogleNewsArticle {
  title: string
  link: string
  pubDate: string
  source: string
  contentSnippet?: string
  enclosure?: { url?: string }
  thumbnail?: string
  content?: string
}

function extractImageFromContent(content: string): string | undefined {
  if (!content) return undefined
  
  const imgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/i
  const match = content.match(imgRegex)
  if (match) return match[1]
  
  return undefined
}

async function fetchViaRSS(): Promise<GoogleNewsArticle[]> {
  const topics = ['artificial+intelligence', 'machine+learning', 'generative+AI', 'OpenAI']
  const allArticles: GoogleNewsArticle[] = []

  for (const topic of topics) {
    const rssUrl = `https://news.google.com/rss/search?q=${topic}+when:1d&hl=en-US&gl=US&ceid=US:en`
    const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}&count=8`

    try {
      const res = await fetch(apiUrl, { next: { revalidate: 1800 } })
      if (!res.ok) continue
      const data = await res.json()
      const items = (data.items || []).map((item: any) => ({
        title: item.title,
        link: item.link,
        pubDate: item.pubDate,
        source: item.source?.title || 'Google News',
        contentSnippet: item.contentSnippet || item.description || '',
        thumbnail: item.thumbnail,
        enclosure: item.enclosure,
        content: item.content,
      }))
      allArticles.push(...items)
    } catch {
      continue
    }
  }

  return allArticles.slice(0, 20)
}

export async function GET() {
  try {
    const articles = await fetchViaRSS()

    const items: RawNewsItem[] = articles.map((article, idx) => {
      let imageUrl = article.thumbnail || article.enclosure?.url
      
      if (!imageUrl && article.content) {
        imageUrl = extractImageFromContent(article.content)
      }
      
      return {
        id: `google-${idx}-${Date.now()}`,
        title: article.title,
        summary: article.contentSnippet?.slice(0, 800) || article.title,
        url: article.link,
        source: 'google',
        sourceLabel: article.source || 'Google News',
        publishedAt: article.pubDate || new Date().toISOString(),
        tags: extractTags(article.title + ' ' + (article.contentSnippet || '')),
        imageUrl,
      }
    })

    return NextResponse.json({ items })
  } catch (error) {
    return NextResponse.json({ items: [], error: 'Failed to fetch Google News' }, { status: 500 })
  }
}
