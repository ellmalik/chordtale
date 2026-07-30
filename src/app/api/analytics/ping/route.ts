import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

const BOT_PATTERNS = [
  'bot', 'crawler', 'spider', 'scraper', 'curl', 'wget', 'python-requests',
  'go-http-client', 'java/', 'libwww', 'httpclient', 'nutch', 'phpcrawl',
  'msnbot', 'slurp', 'yandex', 'baiduspider', 'sogou', 'exabot',
  'facebot', 'facebookexternalhit', 'twitterbot', 'linkedinbot',
  'whatsapp', 'telegrambot', 'discordbot', 'slackbot',
  'headless', 'puppeteer', 'phantomjs', 'selenium', 'ahrefsbot',
  'semrush', 'majestic', 'archive.org', 'ia_archiver', 'datadog',
  'newrelic', 'pingdom', 'uptimerobot', 'statuscake',
]

function isBot(ua: string | null): boolean {
  if (!ua) return true
  const lower = ua.toLowerCase()
  return BOT_PATTERNS.some((pattern) => lower.includes(pattern))
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))
    const { path, sessionId } = body

    if (!sessionId) {
      return NextResponse.json({ success: false, error: 'sessionId required' }, { status: 400 })
    }

    const ua = request.headers.get('user-agent') || ''
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
               request.headers.get('x-real-ip') ||
               '127.0.0.1'

    // Cleanup stale sessions (older than 5 minutes)
    await prisma.userOnline.deleteMany({
      where: { lastSeenAt: { lt: new Date(Date.now() - 5 * 60 * 1000) } },
    })

    // Upsert current session
    const isBotUser = isBot(ua)
    if (!isBotUser) {
      await prisma.userOnline.upsert({
        where: { sessionId },
        update: { lastSeenAt: new Date(), path, ipAddress: ip },
        create: { sessionId, ipAddress: ip, userAgent: ua, path },
      })
    }

    // Count real users online (unique sessions in last 3 minutes)
    const realUsers = await prisma.userOnline.count({
      where: { lastSeenAt: { gte: new Date(Date.now() - 3 * 60 * 1000) } },
    })

    // Count all users including potential bots (for comparison)
    const totalSessions = await prisma.userOnline.count({
      where: { lastSeenAt: { gte: new Date(Date.now() - 3 * 60 * 1000) } },
    })

    return NextResponse.json({
      success: true,
      data: {
        realUsersOnline: realUsers,
        totalSessions,
        isBot: isBotUser,
        lastSeen: new Date().toISOString(),
      },
    })
  } catch (error) {
    console.error('Ping error:', error)
    return NextResponse.json({ success: false, error: 'Ping failed' }, { status: 500 })
  }
}

// GET: Return current online count
export async function GET() {
  try {
    // Cleanup stale sessions
    await prisma.userOnline.deleteMany({
      where: { lastSeenAt: { lt: new Date(Date.now() - 5 * 60 * 1000) } },
    })

    const realUsers = await prisma.userOnline.count({
      where: { lastSeenAt: { gte: new Date(Date.now() - 3 * 60 * 1000) } },
    })

    // Recent activity (last 10 sessions)
    const recentSessions = await prisma.userOnline.findMany({
      where: { lastSeenAt: { gte: new Date(Date.now() - 3 * 60 * 1000) } },
      orderBy: { lastSeenAt: 'desc' },
      take: 10,
      select: { ipAddress: true, path: true, lastSeenAt: true },
    })

    return NextResponse.json({
      success: true,
      data: {
        realUsersOnline: realUsers,
        recentSessions: recentSessions.map((s) => ({
          ip: s.ipAddress,
          path: s.path,
          lastSeen: s.lastSeenAt.toISOString(),
        })),
        timestamp: new Date().toISOString(),
      },
    })
  } catch (error) {
    console.error('Online count error:', error)
    return NextResponse.json({ success: false, error: 'Failed' }, { status: 500 })
  }
}
