import { NextRequest, NextResponse } from 'next/server'
import { NewsItem } from '@/types'
import { generateAiSummary } from '@/lib/aiSummary'

type RequestBody = {
  mode: 'item' | 'daily'
  item?: NewsItem
  items?: NewsItem[]
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as RequestBody

    if (body.mode === 'item' && body.item) {
      const result = await generateAiSummary('item', body.item)
      return NextResponse.json(result)
    }

    if (body.mode === 'daily' && body.items) {
      const result = await generateAiSummary('daily', body.items)
      return NextResponse.json(result)
    }

    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  } catch {
    return NextResponse.json({ error: 'Failed to generate summary' }, { status: 500 })
  }
}
