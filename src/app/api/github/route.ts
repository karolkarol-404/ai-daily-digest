import { NextResponse } from 'next/server'
import { RawNewsItem } from '@/types'
import { extractTags } from '@/lib/utils'

interface GitHubRepo {
  full_name: string
  description: string
  html_url: string
  stargazers_count: number
  language: string
  created_at: string
  pushed_at: string
  topics: string[]
  owner: { avatar_url: string }
}

export async function GET() {
  try {
    const queries = ['artificial+intelligence', 'machine+learning', 'llm', 'deep+learning', 'gpt']
    const allItems: RawNewsItem[] = []
    const seen = new Set<string>()

    const results = await Promise.allSettled(
      queries.map(async (q) => {
        const url = `https://api.github.com/search/repositories?q=${q}&sort=stars&order=desc&per_page=10&pushed:>=${getDateThreshold()}`
        const res = await fetch(url, {
          headers: { Accept: 'application/vnd.github.v3+json' },
          next: { revalidate: 1800 },
        })
        if (!res.ok) return []
        const data = await res.json()
        return (data.items || []) as GitHubRepo[]
      })
    )

    for (const result of results) {
      if (result.status !== 'fulfilled') continue
      for (const repo of result.value) {
        if (seen.has(repo.full_name)) continue
        seen.add(repo.full_name)
        allItems.push({
          id: `gh-${repo.full_name.replace('/', '-')}`,
          title: repo.full_name,
          summary: repo.description || 'No description',
          url: repo.html_url,
          source: 'github',
          sourceLabel: 'GitHub',
          publishedAt: repo.pushed_at,
          author: repo.full_name.split('/')[0],
          tags: [...extractTags(repo.description || ''), ...(repo.topics || [])].slice(0, 5),
          imageUrl: repo.owner.avatar_url,
          score: repo.stargazers_count,
        })
      }
    }

    allItems.sort((a, b) => (b.score || 0) - (a.score || 0))

    return NextResponse.json({ items: allItems.slice(0, 20) })
  } catch (error) {
    return NextResponse.json({ items: [], error: 'Failed to fetch GitHub trending' }, { status: 500 })
  }
}

function getDateThreshold(): string {
  const d = new Date()
  d.setDate(d.getDate() - 7)
  return d.toISOString().split('T')[0]
}
