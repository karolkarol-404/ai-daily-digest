import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'AI Daily Digest - 每日AI资讯一站通',
  description: '聚合 Hacker News、GitHub、ArXiv 等来源的每日AI资讯，追踪AI产品发布与研究进展',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
