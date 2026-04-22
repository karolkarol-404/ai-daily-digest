import { NewsItem, NewsSource, NewsCategory } from '@/types'

const AI_KEYWORDS = [
  'ai', 'artificial intelligence', 'machine learning', 'deep learning',
  'gpt', 'llm', 'large language model', 'transformer', 'diffusion',
  'chatgpt', 'claude', 'gemini', 'openai', 'anthropic', 'midjourney',
  'stable diffusion', 'neural network', 'nlp', 'computer vision',
  'generative', 'copilot', 'agi', 'foundation model', 'multimodal',
  'fine-tuning', 'rlhf', 'embedding', 'rag', 'agent', 'mlops',
  'pytorch', 'tensorflow', 'hugging face', 'langchain', 'vector',
]

export function isAIRelated(text: string): boolean {
  const lower = text.toLowerCase()
  return AI_KEYWORDS.some((kw) => lower.includes(kw))
}

export function extractTags(text: string): string[] {
  const lower = text.toLowerCase()
  const tags: string[] = []
  const tagMap: Record<string, string> = {
    gpt: 'GPT', chatgpt: 'ChatGPT', openai: 'OpenAI',
    claude: 'Claude', anthropic: 'Anthropic', gemini: 'Gemini',
    google: 'Google', meta: 'Meta', microsoft: 'Microsoft',
    llm: 'LLM', agi: 'AGI', rag: 'RAG',
    pytorch: 'PyTorch', tensorflow: 'TensorFlow',
    'stable diffusion': 'Stable Diffusion', midjourney: 'Midjourney',
    langchain: 'LangChain', 'hugging face': 'HuggingFace',
    transformer: 'Transformer', diffusion: 'Diffusion',
    multimodal: 'Multimodal', agent: 'AI Agent',
    'neural network': 'Neural Net', 'computer vision': 'CV',
    nlp: 'NLP', generative: 'Generative AI',
  }
  for (const [keyword, tag] of Object.entries(tagMap)) {
    if (lower.includes(keyword) && !tags.includes(tag)) {
      tags.push(tag)
    }
  }
  return tags.slice(0, 5)
}

export function classifyCategory(item: { title: string; summary: string; source: NewsSource; tags: string[] }): NewsCategory {
  const text = (item.title + ' ' + item.summary + ' ' + item.tags.join(' ')).toLowerCase()

  if (item.source === 'arxiv') return 'research'
  if (item.source === 'github') return 'opensource'

  const productKeywords = ['launch', 'release', 'announce', 'launches', ' unveils', 'debuts', 'introduces', 'ships', 'rollout', 'now available', '发布', '上线', '推出']
  const researchKeywords = ['paper', 'research', 'study', 'arxiv', 'benchmark', 'evaluation', 'model architecture', 'training', '论文', '研究']
  const opensourceKeywords = ['open source', 'open-source', 'github', 'repository', 'repo', 'mit license', 'apache license', '开源']

  if (opensourceKeywords.some((kw) => text.includes(kw))) return 'opensource'
  if (researchKeywords.some((kw) => text.includes(kw))) return 'research'
  if (productKeywords.some((kw) => text.includes(kw))) return 'product'

  return 'industry'
}

export function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 60) return `${diffMins}分钟前`
    if (diffHours < 24) return `${diffHours}小时前`
    if (diffDays < 7) return `${diffDays}天前`
    return date.toLocaleDateString('zh-CN')
  } catch {
    return dateStr
  }
}

export function isNewItem(publishedAt: string, thresholdHours = 6): boolean {
  const diffMs = Date.now() - new Date(publishedAt).getTime()
  return diffMs < thresholdHours * 3600000
}

export function estimateReadingTime(text: string): number {
  const chars = text.length
  return Math.max(1, Math.round(chars / 500))
}

export function getSourceIcon(source: NewsSource): string {
  const icons: Record<NewsSource, string> = {
    hackernews: '🔥',
    rss: '📰',
    github: '💻',
    arxiv: '📄',
    google: '🔍',
    reddit: '🗣️',
    producthunt: '🎯',
  }
  return icons[source]
}

export function generateId(source: NewsSource, index: number): string {
  return `${source}-${index}-${Date.now()}`
}
