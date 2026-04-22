import { NextResponse } from 'next/server'
import { RawNewsItem } from '@/types'
import { extractTags } from '@/lib/utils'

interface ArxivEntry {
  id: string
  title: string
  summary: string
  link: string
  published: string
  author: { name: string }[]
  category: { term: string }[]
}

export async function GET() {
  try {
    const categories = ['cs.AI', 'cs.LG', 'cs.CL', 'cs.CV']
    const query = categories.map((c) => `cat:${c}`).join(' OR ')
    const url = `http://export.arxiv.org/api/query?search_query=${encodeURIComponent(query)}&sortBy=submittedDate&sortOrder=descending&max_results=25`

    const res = await fetch(url, { next: { revalidate: 1800 } })
    if (!res.ok) throw new Error('ArXiv fetch failed')

    const xml = await res.text()
    const items: RawNewsItem[] = []

    const entryRegex = /<entry>([\s\S]*?)<\/entry>/g
    let match

    while ((match = entryRegex.exec(xml)) !== null) {
      const entryXml = match[1]

      const title = extractXmlTag(entryXml, 'title')?.replace(/\s+/g, ' ').trim() || 'Untitled'
      const summary = extractXmlTag(entryXml, 'summary')?.replace(/\s+/g, ' ').trim() || ''
      const id = extractXmlTag(entryXml, 'id') || ''
      const published = extractXmlTag(entryXml, 'published') || new Date().toISOString()

      const authors: string[] = []
      const authorRegex = /<author>[\s\S]*?<name>([\s\S]*?)<\/name>[\s\S]*?<\/author>/g
      let authorMatch
      while ((authorMatch = authorRegex.exec(entryXml)) !== null) {
        authors.push(authorMatch[1].trim())
      }

      const categoriesArr: string[] = []
      const catRegex = /category term="([^"]*)"/g
      let catMatch
      while ((catMatch = catRegex.exec(entryXml)) !== null) {
        categoriesArr.push(catMatch[1])
      }

      const arxivId = id.replace('http://arxiv.org/abs/', '')
      items.push({
        id: `arxiv-${arxivId}`,
        title: title,
        summary: summary.slice(0, 300),
        url: `https://arxiv.org/abs/${arxivId}`,
        source: 'arxiv',
        sourceLabel: 'ArXiv',
        publishedAt: published,
        author: authors.slice(0, 3).join(', '),
        tags: [...extractTags(title + ' ' + summary), ...categoriesArr.slice(0, 2)].slice(0, 5),
      })
    }

    return NextResponse.json({ items })
  } catch (error) {
    return NextResponse.json({ items: [], error: 'Failed to fetch ArXiv' }, { status: 500 })
  }
}

function extractXmlTag(xml: string, tag: string): string | null {
  const regex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`)
  const match = xml.match(regex)
  return match ? match[1] : null
}
