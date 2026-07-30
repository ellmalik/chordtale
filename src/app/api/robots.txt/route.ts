import { NextResponse } from 'next/server'

export async function GET() {
  const robotsTxt = `User-agent: *
Allow: /
Allow: /chord
Allow: /artis
Allow: /genre
Disallow: /api/
Disallow: /dashboard/
Disallow: /auth/

User-agent: JinaReader
Disallow: /

User-agent: jina
Disallow: /

User-agent: GPTBot
Disallow: /

User-agent: ChatGPT-User
Disallow: /

User-agent: CCBot
Disallow: /

User-agent: ClaudeBot
Disallow: /

User-agent: PerplexityBot
Disallow: /

User-agent: Bytespider
Disallow: /

User-agent: Amazonbot
Disallow: /

Sitemap: ${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/sitemap.xml`

  return new NextResponse(robotsTxt, {
    headers: { 'Content-Type': 'text/plain' },
  })
}