import { NextResponse } from 'next/server'
import { RawNewsItem } from '@/types'
import { extractTags, isAIRelated } from '@/lib/utils'

interface RedditPost {
  data: {
    title: string
    selftext: string
    url: string
    permalink: string
    created_utc: number
    author: string
    score: number
    num_comments: number
    subreddit: string
    thumbnail?: string
    preview?: {
      images?: Array<{
        source?: { url?: string }
        resolutions?: Array<{ url?: string }>
      }>
    }
  }
}

function getBestImage(post: RedditPost['data']): string | undefined {
  if (post.preview?.images?.[0]?.source?.url) {
    return post.preview.images[0].source.url.replace(/&amp;/g, '&')
  }
  
  if (post.thumbnail && post.thumbnail !== 'self' && post.thumbnail !== 'default' && post.thumbnail !== 'nsfw') {
    return post.thumbnail
  }
  
  return undefined
}

export async function GET() {
  try {
    const subreddits = ['artificial', 'MachineLearning', 'LocalLLaMA', 'ChatGPT', 'ClaudeAI']
    const allPosts: RedditPost[] = []

    for (const sub of subreddits) {
      try {
        const res = await fetch(`https://www.reddit.com/r/${sub}/hot.json?limit=10`, {
          headers: { 'User-Agent': 'AI-Daily-Digest/1.0' },
          next: { revalidate: 1800 },
        })
        if (!res.ok) continue
        const data = await res.json()
        const posts = (data.data?.children || []) as RedditPost[]
        allPosts.push(...posts)
      } catch {
        continue
      }
    }

    const aiPosts = allPosts
      .filter((post) => {
        const text = post.data.title + ' ' + post.data.selftext
        return isAIRelated(text)
      })
      .sort((a, b) => b.data.score - a.data.score)
      .slice(0, 20)

    const items: RawNewsItem[] = aiPosts.map((post, idx) => ({
      id: `reddit-${post.data.permalink.replace(/\//g, '-')}-${idx}`,
      title: post.data.title,
      summary: post.data.selftext?.slice(0, 800) || post.data.title,
      url: `https://reddit.com${post.data.permalink}`,
      source: 'reddit',
      sourceLabel: `r/${post.data.subreddit}`,
      publishedAt: new Date(post.data.created_utc * 1000).toISOString(),
      author: post.data.author,
      tags: extractTags(post.data.title + ' ' + post.data.selftext),
      score: post.data.score,
      imageUrl: getBestImage(post.data),
    }))

    return NextResponse.json({ items })
  } catch (error) {
    return NextResponse.json({ items: [], error: 'Failed to fetch Reddit' }, { status: 500 })
  }
}
