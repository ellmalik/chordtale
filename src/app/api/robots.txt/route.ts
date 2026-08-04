import { NextResponse } from 'next/server'

export async function GET() {
  const robotsTxt = `User-agent: *
Allow: /
Allow: /chord
Allow: /artis
Allow: /genre
Allow: /api/chords
Allow: /api/artists
Allow: /api/genres
Allow: /api/albums
Allow: /api/comments
Allow: /api/public-settings
Allow: /api/seo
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