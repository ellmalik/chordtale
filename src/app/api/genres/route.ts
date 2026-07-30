import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

export async function GET() {
  try {
    const genres = await prisma.genre.findMany({
      include: { _count: { select: { songs: { where: { status: 'PUBLISHED' } } } } },
      orderBy: { name: 'asc' },
    })

    return NextResponse.json({ genres })
  } catch (error) {
    console.error('Get genres error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user || !['SUPER_ADMIN', 'ADMIN', 'EDITOR'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const { name, slug, description } = await request.json()

    if (!name || !slug) {
      return NextResponse.json({ error: 'Name and slug are required' }, { status: 400 })
    }

    // Check if slug already exists
    const existing = await prisma.genre.findUnique({ where: { slug } })
    if (existing) {
      return NextResponse.json({ error: 'Slug already exists' }, { status: 409 })
    }

    const genre = await prisma.genre.create({
      data: { name, slug, description },
    })

    return NextResponse.json({ genre }, { status: 201 })
  } catch (error) {
    console.error('Create genre error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
