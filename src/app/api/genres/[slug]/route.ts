import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params

    const genre = await prisma.genre.findUnique({
      where: { slug },
      include: {
        songs: {
          where: {
            status: 'PUBLISHED',
          },
          include: {
            artist: true,
          },
          orderBy: {
            title: 'asc',
          },
        },
        _count: {
          select: {
            songs: {
              where: {
                status: 'PUBLISHED',
              },
            },
          },
        },
      },
    })

    if (!genre) {
      return NextResponse.json(
        { error: 'Genre not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      genre,
    })
  } catch (error) {
    console.error('Get genre detail error:', error)

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
