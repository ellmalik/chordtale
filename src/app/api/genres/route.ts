import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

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