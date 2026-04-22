import { NewsCategory, NewsItem } from '@/types'
import { translateTitle } from '@/lib/chineseSummary'

type MinimalNewsItem = Pick<NewsItem, 'title' | 'summary' | 'sourceLabel' | 'category' | 'chineseTitle' | 'tags'>

const EXTRA_TRANSLATIONS: Array<[RegExp, string]> = [
  [/\bforex\b/gi, '外汇'],
  [/\bbot\b/gi, '机器人'],
  [/\bbots\b/gi, '机器人'],
  [/\bdevelopment\b/gi, '开发'],
  [/\bmodern\b/gi, '现代'],
  [/\bguide\b/gi, '指南'],
  [/\bworkflow\b/gi, '工作流'],
  [/\btool\b/gi, '工具'],
  [/\btools\b/gi, '工具'],
  [/\bplatform\b/gi, '平台'],
  [/\bsystem\b/gi, '系统'],
  [/\bframework\b/gi, '框架'],
  [/\bdeveloper\b/gi, '开发者'],
  [/\bdevelopers\b/gi, '开发者'],
  [/\btrading\b/gi, '交易'],
  [/\bmarket\b/gi, '市场'],
  [/\bautomation\b/gi, '自动化'],
  [/\banalysis\b/gi, '分析'],
  [/\bapplication\b/gi, '应用'],
  [/\bapplications\b/gi, '应用'],
  [/\bsolution\b/gi, '解决方案'],
  [/\bperformance\b/gi, '性能'],
  [/\bsecurity\b/gi, '安全'],
]

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => {
      const code = Number.parseInt(hex, 16)
      return Number.isNaN(code) ? _ : String.fromCharCode(code)
    })
    .replace(/&#(\d+);/g, (_, num: string) => {
      const code = Number.parseInt(num, 10)
      return Number.isNaN(code) ? _ : String.fromCharCode(code)
    })
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
}

function stripUrls(text: string): string {
  return text.replace(/https?:\/\/\S+/gi, ' ').replace(/www\.\S+/gi, ' ')
}

function normalizeReadableSummary(text: string): string {
  return stripUrls(text)
    .replace(/\b(livestream|system card|read more|source):/gi, ' ')
    .replace(/[|:;,\-]{2,}/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function isUrlHeavyText(text: string): boolean {
  const urlMatches = text.match(/https?:\/\/\S+/gi) || []
  const slashEntityMatches = text.match(/&#x2f;|\//gi) || []
  const normalized = text.trim()

  if (urlMatches.length >= 2) return true
  if (normalized.length > 0 && slashEntityMatches.length > normalized.length / 12) return true
  if (/^\s*(livestream|system card|read more|source):/i.test(normalized)) return true

  return false
}

export function cleanSummaryText(text: string): string {
  return decodeHtmlEntities(text)
    .replace(/<[^>]*>/g, ' ')
    .replace(/\[(.*?)\]\((.*?)\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
}

function isMeaningfulSummary(summary: string, title: string): boolean {
  const normalizedSummary = cleanSummaryText(summary).toLowerCase()
  const normalizedTitle = cleanSummaryText(title).toLowerCase()

  if (!normalizedSummary) return false
  if (normalizedSummary === normalizedTitle) return false
  if (normalizedSummary.length < 24) return false
  if (isUrlHeavyText(normalizedSummary)) return false

  return true
}

function translateFragment(text: string): string {
  let result = translateTitle(cleanSummaryText(text))

  for (const [pattern, replacement] of EXTRA_TRANSLATIONS) {
    result = result.replace(pattern, replacement)
  }

  return result.replace(/\s+/g, ' ').trim()
}

function buildTopicFromTitle(title: string): string {
  const cleanedTitle = cleanSummaryText(title)

  const roleMatch = cleanedTitle.match(/^the role of (.+) in (.+)$/i)
  if (roleMatch) {
    return `${translateFragment(roleMatch[1])}在${translateFragment(roleMatch[2])}中的作用`
  }

  const howMatch = cleanedTitle.match(/^how (.+)$/i)
  if (howMatch) {
    return `如何${translateFragment(howMatch[1])}`
  }

  const whyMatch = cleanedTitle.match(/^why (.+)$/i)
  if (whyMatch) {
    return `${translateFragment(whyMatch[1])}背后的原因`
  }

  const translated = translateFragment(cleanedTitle)
  return translated && translated !== cleanedTitle ? translated : `“${cleanedTitle}”相关内容`
}

function buildValueSentence(category: NewsCategory, tags: string[]): string {
  const tagText = tags.length > 0 ? `，并涉及 ${tags.slice(0, 3).join('、')} 等关键词` : ''

  switch (category) {
    case 'product':
      return `重点在于它带来的新功能、使用方式和落地价值${tagText}，方便快速判断是否值得试用或跟进。`
    case 'research':
      return `重点在于方法设计、实验结果和适用场景${tagText}，有助于快速判断这项研究是否值得深入阅读。`
    case 'opensource':
      return `重点在于项目能力、技术栈和可复用场景${tagText}，对评估是否接入或二次开发有直接参考价值。`
    default:
      return `重点在于事件背景、应用方向和潜在影响${tagText}，帮助快速理解这条新闻为什么值得关注。`
  }
}

function buildTopicSummary(item: MinimalNewsItem): string {
  const cleanedTitle = cleanSummaryText(item.title)
  const translatedTitle = translateFragment(cleanedTitle)
  const topic = buildTopicFromTitle(cleanedTitle)

  if (item.category === 'product') {
    return `这条内容主要介绍 ${translatedTitle || cleanedTitle} 的新能力、使用方式或发布动态，适合快速判断这个产品更新是否值得关注。`
  }

  if (item.category === 'research') {
    return `这条内容主要围绕${topic}展开，重点通常在方法设计、实验结果或适用场景，适合据此判断是否值得进一步阅读论文原文。`
  }

  if (item.category === 'opensource') {
    return `这条内容主要介绍 ${translatedTitle || cleanedTitle} 相关的开源项目能力与使用场景，适合快速评估它是否值得收藏、试用或二次开发。`
  }

  return `这条内容主要围绕${topic}展开，适合结合原文进一步了解具体背景、关键细节和实际影响。`
}

export function getDisplaySummary(item: MinimalNewsItem): string {
  if (isMeaningfulSummary(item.summary, item.title)) {
    const cleanedSummary = normalizeReadableSummary(cleanSummaryText(item.summary))
    if (cleanedSummary.length >= 24) {
      return cleanedSummary
    }
  }

  return buildTopicSummary(item)
}

export function buildChineseFallbackSummary(item: MinimalNewsItem): string {
  const title = item.chineseTitle || translateTitle(item.title) || item.title
  const topic = buildTopicFromTitle(item.title)
  const summary = getDisplaySummary(item)
  const value = buildValueSentence(item.category, item.tags)

  return `【${title}】\n\n这条内容来自 ${item.sourceLabel}，核心话题是${topic}。\n\n${summary}\n\n${value}`
}
