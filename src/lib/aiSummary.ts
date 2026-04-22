import { NewsItem } from '@/types'
import { buildChineseFallbackSummary, getDisplaySummary } from '@/lib/summaryFallback'

type SummaryMode = 'item' | 'daily'

type SummaryResult = {
  summary: string
  provider: 'ai' | 'fallback'
}

const OPENAI_BASE_URL = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1'
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini'
const OPENAI_API_KEY = process.env.OPENAI_API_KEY

export async function generateAiSummary(mode: SummaryMode, payload: NewsItem | NewsItem[]): Promise<SummaryResult> {
  const fallbackSummary = mode === 'item' 
    ? buildFallbackItemSummary(payload as NewsItem) 
    : buildFallbackDailySummary(payload as NewsItem[])

  if (!OPENAI_API_KEY) {
    return {
      summary: fallbackSummary,
      provider: 'fallback',
    }
  }

  try {
    const prompt = mode === 'item'
      ? buildItemPrompt(payload as NewsItem)
      : buildDailyPrompt(payload as NewsItem[])

    const response = await fetch(`${OPENAI_BASE_URL.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        temperature: 0.3,
        messages: [
          {
            role: 'system',
            content: '你是一个专业的中文 AI 资讯编辑。你的任务是基于提供的标题和摘要，用 2-3 句话总结这条资讯的核心内容。不要泛泛而谈，要具体说明：这是什么、做了什么、有什么价值。控制在 100 字以内。',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
      }),
      cache: 'no-store',
    })

    if (!response.ok) {
      throw new Error(`AI summary request failed: ${response.status}`)
    }

    const data = await response.json()
    const summary = data?.choices?.[0]?.message?.content?.trim()

    if (!summary) {
      throw new Error('AI summary was empty')
    }

    return { summary, provider: 'ai' }
  } catch {
    return {
      summary: fallbackSummary,
      provider: 'fallback',
    }
  }
}

function buildItemPrompt(item: NewsItem): string {
  return [
    '请用 2-3 句话总结以下 AI 资讯的核心内容：',
    '',
    `标题：${item.title}`,
    `摘要：${item.summary}`,
    `来源：${item.sourceLabel}`,
    '',
    '要求：',
    '1. 具体说明这是什么项目/技术/事件',
    '2. 它做了什么或解决了什么问题',
    '3. 有什么实际价值或影响',
    '4. 控制在 100 字以内',
    '5. 不要泛泛而谈，要基于提供的内容具体总结',
  ].join('\n')
}

function buildDailyPrompt(items: NewsItem[]): string {
  const topItems = items.slice(0, 12).map((item, index) => {
    return `${index + 1}. ${item.title}\n${item.summary.slice(0, 200)}`
  }).join('\n\n')

  return [
    '请基于以下 AI 新闻列表生成一份中文"每日早报"。',
    '',
    '要求：',
    '1. 先给出 3-5 条今天最值得关注的结论',
    '2. 每条结论具体说明：这是什么、做了什么、为什么重要',
    '3. 不要泛泛而谈，要基于新闻内容具体总结',
    '4. 控制在 300 字以内',
    '',
    '---',
    topItems,
    '---',
  ].join('\n\n')
}

function buildFallbackItemSummary(item: NewsItem): string {
  return buildChineseFallbackSummary({
    ...item,
    summary: getDisplaySummary(item),
  })
}

function buildFallbackDailySummary(items: NewsItem[]): string {
  if (items.length === 0) return '暂无资讯'

  const topItems = items.slice(0, 5)
  const lines = topItems.map((item, idx) => {
    const summary = getDisplaySummary(item).slice(0, 80)
    return `${idx + 1}. ${item.chineseTitle || item.title}${summary ? '：' + summary : ''}`
  })

  return `今日 AI 热点（共 ${items.length} 条）：\n\n${lines.join('\n\n')}`
}
