import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user || !['SUPER_ADMIN', 'ADMIN'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '100')

    const botLogs = await prisma.botLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit
    })

    const copyAttempts = await prisma.copyAttemptLog.findMany({
      include: {
        song: { select: { id: true, slug: true, title: true } },
        user: { select: { id: true, name: true, email: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: limit
    })

    // Stats
    const blockedCount = await prisma.botLog.count({ where: { blocked: true } })
    const uniqueUserAgents = await prisma.botLog.findMany({ distinct: ['userAgent'] })
    const copyCount = await prisma.copyAttemptLog.count()

    return NextResponse.json({ 
      botLogs, 
      copyAttempts,
      stats: {
        blockedCount,
        uniqueUserAgentCount: uniqueUserAgents.length,
        copyAttemptCount: copyCount
      }
    })
  } catch (error) {
    console.error('Get bot protection error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user || !['SUPER_ADMIN', 'ADMIN'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const data = await request.json()
    const { id, blocked } = data

    const botLog = await prisma.botLog.update({
      where: { id: parseInt(id) },
      data: { blocked }
    })

    return NextResponse.json({ botLog })
  } catch (error) {
    console.error('Update bot protection error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
