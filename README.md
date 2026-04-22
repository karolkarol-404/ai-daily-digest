# AI Daily Digest

一个基于 `Next.js + Tailwind` 的 AI 资讯聚合应用，聚合 Hacker News、AI RSS、GitHub 和 ArXiv，并提供中文热点速览、AI 解读和每日早报。

## 本地启动

```bash
npm install
npm run dev
```

访问 `http://localhost:3000`

## AI 摘要配置

项目支持 OpenAI 兼容接口。

复制 `.env.example` 为 `.env.local`，填写以下变量：

```bash
OPENAI_API_KEY=你的key
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_MODEL=gpt-4o-mini
```

说明：

- 未配置 `OPENAI_API_KEY` 时，应用仍可运行
- 此时“AI 中文解读”和“今日 AI 早报”会自动回退为规则摘要
- 如果你使用的是兼容 OpenAI API 的第三方模型服务，只需要替换 `OPENAI_BASE_URL` 和 `OPENAI_MODEL`

## 已实现功能

- 多来源 AI 资讯聚合
- 中文标题增强
- 热点标签与来源分布
- 每渠道中文热点摘要
- 单条新闻 AI 中文解读
- 独立“今日 AI 早报”页面
- 收藏、搜索、分类筛选
- 自动刷新与新内容提醒
- 深色模式
