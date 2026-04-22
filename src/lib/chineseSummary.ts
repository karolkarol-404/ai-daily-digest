import { NewsItem, ChannelSummary, NewsSource } from '@/types'

// Enhanced translation with common AI phrases and patterns
const PHRASE_TRANSLATIONS: Record<string, string> = {
  // Companies
  'openai': 'OpenAI',
  'chatgpt': 'ChatGPT',
  'gpt-4': 'GPT-4',
  'gpt-5': 'GPT-5',
  'claude': 'Claude',
  'anthropic': 'Anthropic',
  'gemini': 'Gemini',
  'google': 'Google',
  'meta': 'Meta',
  'facebook': 'Facebook',
  'microsoft': 'Microsoft',
  'amazon': 'Amazon',
  'nvidia': 'NVIDIA',
  'apple': 'Apple',
  'deepmind': 'DeepMind',
  'midjourney': 'Midjourney',
  'stable diffusion': 'Stable Diffusion',
  'langchain': 'LangChain',
  'hugging face': 'HuggingFace',
  'huggingface': 'HuggingFace',
  'pytorch': 'PyTorch',
  'tensorflow': 'TensorFlow',
  
  // Concepts
  'artificial intelligence': '人工智能',
  'machine learning': '机器学习',
  'deep learning': '深度学习',
  'neural network': '神经网络',
  'large language model': '大语言模型',
  'llm': '大语言模型',
  'generative ai': '生成式AI',
  'computer vision': '计算机视觉',
  'natural language processing': '自然语言处理',
  'nlp': '自然语言处理',
  'reinforcement learning': '强化学习',
  'transformer': 'Transformer',
  'diffusion model': '扩散模型',
  'foundation model': '基础模型',
  'multimodal': '多模态',
  'agent': '智能体',
  'embedding': '嵌入',
  'fine-tuning': '微调',
  'rag': 'RAG检索增强',
  'agi': '通用人工智能',
  
  // Actions
  'announces': '宣布',
  'announce': '宣布',
  'launches': '发布',
  'launch': '发布',
  'releases': '发布',
  'release': '发布',
  'introduces': '推出',
  'introduce': '推出',
  'unveils': '发布',
  'unveil': '发布',
  'showcase': '展示',
  'demonstrates': '演示',
  'demonstrate': '演示',
  'open source': '开源',
  'open-source': '开源',
  'raises': '获得',
  'funding': '融资',
  'acquisition': '收购',
  'partnership': '合作',
  'role': '作用',
  'modern': '现代',
  'forex': '外汇',
  'bot': '机器人',
  'bots': '机器人',
  'development': '开发',
  'guide': '指南',
  'workflow': '工作流',
  'developer': '开发者',
  'developers': '开发者',
  'trading': '交易',
  'market': '市场',
  'article': '文章',
  'news': '新闻',
  
  // Common tech terms
  'benchmark': '基准测试',
  'dataset': '数据集',
  'architecture': '架构',
  'inference': '推理',
  'training': '训练',
  'deployment': '部署',
  'optimization': '优化',
  'automation': '自动化',
  'chatbot': '聊天机器人',
  'assistant': '助手',
  'copilot': 'Copilot',
  'image generation': '图像生成',
  'text generation': '文本生成',
  'code generation': '代码生成',
  'voice': '语音',
  'robotics': '机器人',
  'autonomous': '自主',
  'real-time': '实时',
  'scalable': '可扩展',
  'efficient': '高效',
  'state-of-the-art': '最先进',
  'performance': '性能',
  'accuracy': '准确率',
  
  // Industry
  'startup': '初创公司',
  'enterprise': '企业',
  'platform': '平台',
  'api': 'API',
  'integration': '集成',
  'valuation': '估值',
  'ipo': '上市',
  'privacy': '隐私',
  'security': '安全',
  'ethics': '伦理',
  'regulation': '监管',
  'policy': '政策',
}

export function translateTitle(title: string): string {
  let result = title

  // Sort by length (longest first) to avoid partial replacements
  const entries = Object.entries(PHRASE_TRANSLATIONS)
    .sort((a, b) => b[0].length - a[0].length)

  for (const [eng, chn] of entries) {
    const regex = new RegExp(`\\b${eng}\\b`, 'gi')
    result = result.replace(regex, chn)
  }

  // If translation made some progress, return it even if still partially English
  if (result !== title) {
    return result
  }

  // If completely untranslatable, just return original title without ugly prefix
  return title
}

export function generateChannelSummary(items: NewsItem[], source: NewsSource): ChannelSummary {
  const sourceItems = items.filter((item) => item.source === source)
  const sourceLabel = sourceItems[0]?.sourceLabel || source
  const icons: Record<NewsSource, string> = {
    hackernews: '🔥', rss: '📰', github: '💻', arxiv: '📄', google: '🔍', reddit: '🗣️', producthunt: '🎯',
  }

  const topItems = sourceItems.slice(0, 5)
  const trendingTags = getTopTags(sourceItems, 5)

  const summary = buildChineseSummary(source, topItems, trendingTags)

  return {
    source,
    sourceLabel,
    icon: icons[source],
    summary,
    topItems: topItems.map((item) => ({
      title: item.title,
      chineseTitle: item.chineseTitle,
      url: item.url,
    })),
    trendingTags,
  }
}

function buildChineseSummary(source: NewsSource, topItems: NewsItem[], tags: string[]): string {
  if (topItems.length === 0) return '暂无最新资讯'

  const sourceIntros: Record<NewsSource, string> = {
    hackernews: 'Hacker News 社区今日热议：',
    rss: 'AI行业新闻速递：',
    github: 'GitHub热门AI开源项目：',
    arxiv: 'ArXiv最新AI论文动态：',
    google: 'Google AI搜索热点：',
    reddit: 'Reddit AI社区讨论：',
    producthunt: 'Product Hunt AI新品：',
  }

  let summary = sourceIntros[source]

  const highlights = topItems.slice(0, 3)
  highlights.forEach((item, idx) => {
    const tag = item.tags[0] ? `【${item.tags[0]}】` : ''
    summary += `\n${idx + 1}. ${tag}${item.chineseTitle}`
  })

  if (tags.length > 0) {
    summary += `\n\n🔥 热门标签：${tags.join('、')}`
  }

  return summary
}

function getTopTags(items: NewsItem[], limit: number): string[] {
  const tagCount: Record<string, number> = {}
  items.forEach((item) => {
    item.tags.forEach((tag) => {
      tagCount[tag] = (tagCount[tag] || 0) + 1
    })
  })
  return Object.entries(tagCount)
    .sort(([, a], [, b]) => b - a)
    .slice(0, limit)
    .map(([tag]) => tag)
}

export function generateFullDigest(items: NewsItem[]): string {
  const sources: NewsSource[] = ['hackernews', 'rss', 'github', 'arxiv', 'google', 'reddit', 'producthunt']
  const now = new Date()
  const dateStr = now.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })

  let digest = `📋 AI Daily Digest · ${dateStr}\n${'═'.repeat(30)}\n\n`

  const allTags = getTopTags(items, 10)
  if (allTags.length > 0) {
    digest += `🏷️ 今日热词：${allTags.join(' · ')}\n\n`
  }

  sources.forEach((source) => {
    const channelSummary = generateChannelSummary(items, source)
    digest += `${channelSummary.icon} ${channelSummary.sourceLabel}\n${'─'.repeat(20)}\n`
    digest += channelSummary.summary
    digest += '\n\n'
  })

  digest += `${'═'.repeat(30)}\n💡 共 ${items.length} 条AI资讯，点击各条目查看详情`

  return digest
}
