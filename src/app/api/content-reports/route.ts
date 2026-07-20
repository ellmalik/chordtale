import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user || !['SUPER_ADMIN', 'ADMIN', 'EDITOR'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const actionType = searchParams.get('actionType')
    const limit = parseInt(searchParams.get('limit') || '100')

    let where: any = {}
    if (actionType) {
      where.actionType = actionType
    }

    const copyAttempts = await prisma.copyAttemptLog.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true } },
        song: { select: { id: true, title: true, slug: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: limit
    })

    const stats = await prisma.copyAttemptLog.groupBy({
      by: ['actionType'],
      _count: { id: true }
    })

    return NextResponse.json({ copyAttempts, stats })
  } catch (error) {
    console.error('Get content reports error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
