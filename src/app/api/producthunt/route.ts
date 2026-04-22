import { NextResponse } from 'next/server'
import { RawNewsItem } from '@/types'
import { extractTags } from '@/lib/utils'

interface PHPost {
  id: number
  name: string
  tagline: string
  description: string
  url: string
  votes_count: number
  created_at: string
  thumbnail?: { image_url?: string }
  topics: { name: string }[]
  user: { name: string }
  screenshot_url?: string
}

function extractImageFromContent(content: string): string | undefined {
  if (!content) return undefined
  
  const imgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/i
  const match = content.match(imgRegex)
  if (match) return match[1]
  
  return undefined
}

export async function GET() {
  try {
    const res = await fetch('https://www.producthunt.com/feed?category=artificial-intelligence', {
      next: { revalidate: 1800 },
    })

    if (!res.ok) {
      return NextResponse.json({ items: [], error: 'Failed to fetch Product Hunt' }, { status: 500 })
    }

    const xml = await res.text()
    const items: RawNewsItem[] = []

    const entryRegex = /<item>([\s\S]*?)<\/item>/g
    let match

    while ((match = entryRegex.exec(xml)) !== null) {
      const entryXml = match[1]

      const title = extractXmlTag(entryXml, 'title')?.trim() || 'Untitled'
      const link = extractXmlTag(entryXml, 'link')?.trim() || '#'
      const pubDate = extractXmlTag(entryXml, 'pubDate') || new Date().toISOString()
      const description = extractXmlTag(entryXml, 'description') || ''
      
      let imageUrl = extractImageFromContent(description)

      items.push({
        id: `ph-${items.length}`,
        title,
        summary: description.replace(/<[^>]*>/g, '').slice(0, 800),
        url: link,
        source: 'producthunt',
        sourceLabel: 'Product Hunt',
        publishedAt: pubDate,
        tags: extractTags(title + ' ' + description),
        imageUrl,
      })
    }

    return NextResponse.json({ items: items.slice(0, 20) })
  } catch (error) {
    return NextResponse.json({ items: [], error: 'Failed to fetch Product Hunt' }, { status: 500 })
  }
}

function extractXmlTag(xml: string, tag: string): string | null {
  const regex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`)
  const match = xml.match(regex)
  return match ? match[1] : null
}
